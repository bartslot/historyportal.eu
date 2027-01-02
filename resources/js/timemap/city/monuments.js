import * as THREE from 'three';
import { MAT } from './wash-material.js';
import { createSolid, wallFrame, openingShape, paintOpening, ink3, dim, UP, DOWN } from './solid.js';
import { slopeFrame } from './pieces/roofs.js';
import { clothUv, tileUv } from './piece-look.js';
import { hash01 } from './hand.js';
import statues from './statues.json';

// Monuments made of parts. A city's plan says what stands where as a list of parts (plan.json landmarks with
// build: 'parts'), so a new church, mosque, ziggurat, gate, bridge or town wall is data, not code; the same list
// drawn from far off is the city's marker (map-landmarks.js). Every part is a few flat faces and their pen lines.
//
// Frame of a monument: a metres along its bearing, b metres to the right of that, y metres over its ground.
// Parts (t), colours as hex; every one takes c (its colour):
//   box      a b la lb y0 y1 [turn] [win] [roof: flat|gable|gableb|hip|lean|pyramid] [rise] [rc] [over] [merlon] [plain]
//   poly     pts [[a,b]..] y0 y1 [win] [merlon]            a block of any convex outline
//   cyl      a b r [r1] [n] y0 y1 [win] [merlon]           a round or many-sided tower, r1 its top radius
//   dome     a b r y0 h [n] [turn] [shape: round|pointed|bulb] [ribs] [ribc ribw: stone ribs] [half: turn] [rc]   half: a half dome, open side towards turn
//            [tile: glazed] [courses: a vault of brick laid in rings]
//   cone     a b r y0 h [n]
//   ramp     a b la lb [turn] y0 y1    a slope of planks, from y0 at -la/2 to y1 at +la/2
//   plate    a b y [turn] pts [[s,y]..] [d] [pen] [face]   (face: 1 or -1, one side only: painted on a wall) a flat shape standing upright, cut to an outline: a gable's crest, a relief on a wall; s runs along `turn`
//   pane     pts [[a,b,y]..]                          one slope of a tiled roof, pts[0] and pts[1] its eave (a curved roof is a row of them)
//   turned   a b p: [[r, y, pen?]..] [n]     a smooth round body from its outline, foot first: a polished shaft, a base's rolls (pen 1: a line round it there) [flutes: strokes down it]
//   wreath   a b r y [h] [n]                 a garland of laurel round a shaft
//   capital  a b r y0 y1 [n]                 a Corinthian head on a shaft of radius r: two rows of leaves, scrolls under the corners of its slab
//   pishtaq  a b la lb y0 y1 w h d [c] [vc]   a Persian portal, its front towards -a: a tiled face round a pointed recess d deep, w wide and h high,
//            a band of writing round the face, the recess closed by rows of little arches (muqarnas), a door at its back
//   arcade   a0 b0 a1 b1 y0 y1 bays [w] [shape] [open] [d]  a wall on a line, its bays painted openings on both sides
//   arch     a0 b0 a1 b1 y1 w hs [d] [shape] [oc]     a wall with one real opening through it: w wide, springing at hs, d thick
//   cols     a0 b0 a1 b1 y0 y1 n [r] [beam]                a row of columns under a beam
//   wall     pts h w [merlon] [tower: {every, size, h, round}] [closed]   a town wall
//   bridge   a0 b0 a1 b1 w y [spans] [rise] [foot] [parapet] [low] [piles: posts per row, for a timber bridge] [planks: a board's width] [paved: a stone's width, for a road with drawn joints] [leaves: degrees, the middle span is a drawbridge standing open]  arches between piers; low: the deck's height at its ends
//   gallery  a0 b0 a1 b1 d y0 y1 yt [yt1] [bow] [rise] [rc] [bays] [cloth] [street]  a long roof on posts over a row of stalls, boarded to the waist: floor y0 to y1 along it (bow: higher in between), eaves at yt to yt1
//   stairs   a b la lb y0 y1 [n]                           rises along a
//   awning   a b la lb y [turn] [c] [kind: clothUv's]            a trader's roof: a cloth over a ridge on thin poles, its ends hanging
//   flat     a b la lb y                                   a paved terrace top
//   model    m a b y0 [k: times life size] [turn] [lite: the coarser one close by too] [deep, press: pressed flat, a relief: facing out, or seen from the side]          a bronze of statues.json, looking along a (free models: scripts/city/statues)
// glazed tile, on a box, a cyl or a dome: tile: true (its own field, a lattice on a cyl; 'scrolls' there: as a dome); frieze: [{y h [c] [kind]}]: bands of writing round a box or a cyl
//   rope     a0 b0 y0 a1 b1 y1                              one pen line
// win: {w h step y [shape] [c] [frame] [stripe: every other stone of the frame] [edge]}, or a list of them: rows of openings; y the foot of the row, or a list.

const DARK = '#8a6f58', LIT = new THREE.Color('#e2c79c');
const TAU = Math.PI * 2;
// what a cap is covered with, read off its colour: terracotta tiles, or slate (roof-look.js pens both)
const clay = (c) => { const k = new THREE.Color(c); return k.g < k.r * 0.6; };
const slate = (c) => { const k = new THREE.Color(c); return k.b > k.r * 1.1; };

// a beam or a post by its colour: brown wood is drawn as boards, the rest as dressed stone in courses (piece-look.js)
const woody = (c) => { const k = new THREE.Color(c); return k.r > k.b * 3 && 0.21 * k.r + 0.72 * k.g + 0.07 * k.b < 0.38; };
// green ground: a garden, drawn with its paths, beds and basins (wash-material.js MAT.garden; ruv over 150: a great one, its middle at 300: over 511 it does not fit the packed attribute)
const planted = (c) => { const k = new THREE.Color(c); return k.g > k.r * 1.02 && k.g > k.b * 1.3; };
const stuff = (c) => (woody(c) ? MAT.timber : MAT.ashlar);

export function buildMonument(mon, groundY, { podium = 0, deep = 0, origin = [0, 0], detail = 1 } = {}) {
  const S = createSolid(groundY, { podium, deep, skirt: mon.skirt ?? 1.5 });
  const th = ((mon.bearing ?? 0) * Math.PI) / 180;
  const fa = [Math.sin(th), -Math.cos(th)], fb = [Math.cos(th), Math.sin(th)];
  const P2 = (a, b) => [origin[0] + fa[0] * a + fb[0] * b, origin[1] + fa[1] * a + fb[1] * b];
  const P = (a, b, y) => { const p = P2(a, b); return [p[0], groundY + y, p[1]]; };
  // a part whose foot is at the ground runs on down to the lowest ground round the building
  const foot = (y) => (y <= 0.01 ? S.y0 - groundY : y);
  const base = mon.c ?? '#efe0c4';

  /** The dark of an opening in a row: no two the same wash, one in four or five much thinner (a room with light in it). Every arch of a harbour or a
   *  mosque had the very same dark, and that is what gave the rows away (Astra, Mac checks 33 and 34). */
  const depth = (c, w, s, y) => {
    const [x, , z] = w.at(s, 0), r = hash01(x, z, 31 + Math.round(y)), light = hash01(z, x, 37 + Math.round(y)) > 0.78 ? 0.6 : 0.2 * r;
    return dim(c, 0.76 + 0.4 * r).lerp(LIT, light);
  };
  const windows = (w, win, y1, hole) => {
    if (!win) return;
    for (const o of Array.isArray(win) ? win : [win]) {
      const edge = o.edge ?? o.w * 0.8, room = w.len - 2 * edge;
      if (room < o.w * 0.6) continue;
      const k = o.n ?? Math.max(1, Math.floor(room / o.step + 0.35));
      for (const y of Array.isArray(o.y) ? o.y : [o.y]) {
        if (y + o.h > y1 + 0.01) continue;
        for (let i = 0; i < k; i++) if (!hole || y > hole[1] || Math.abs(edge + (room * (i + 0.5)) / k - w.len / 2) > hole[0] + o.w / 2) paintOpening(S, w, edge + (room * (i + 0.5)) / k, groundY + y, { shape: o.shape ?? 'round', width: o.w, height: o.h, colour: depth(o.c ?? DARK, w, edge + (room * (i + 0.5)) / k, y), frame: o.frame ?? null, stripe: o.stripe ?? null, frameW: o.fw ?? 0.25, cls: 'fine', lift: 0.06, door: true });
      }
    }
  };
  const merlons = (w, y, type, c, th2 = 0.6) => {
    // 'round-far': round close by, out of sight of the start view; from afar four points and no thickness (Baghdad's were 83,000 triangles)
    const cheap = type === 'round-far' && !detail, kind = type === 'round-far' ? 'round' : type;
    // teeth along a parapet: a box each near (four faces), step: Mesopotamian and Mamluk stepped teeth, swallow: Ghibelline, else square
    const pitch = kind === 'round' ? 5.4 : kind === 'big' ? 5 : 2.4, n = Math.max(1, Math.round(w.len / pitch)), p = w.len / n, tw0 = p * 0.55, great = kind === 'round', h0 = great ? 2.9 : kind === 'big' ? 1.9 : 1.1, great0 = great && !cheap, plain = great || kind === 'big' || kind === 'square';
    if (great) th2 = Math.max(th2, 1.5);   // great round battlements (Baghdad): blocks one sees the thickness of
    if (detail) S.ink(w.at(0, y, -th2), w.at(w.len, y, -th2), 'fine');   // their foot, seen from the roof side: without it the teeth were loose marks
    for (let i = 0; i < n; i++) {
      // laid by hand: a tooth stands a little lower or off its place, one in twenty-five has crumbled to half
      const at0 = w.at(p * (i + 0.5), 0), r1 = hash01(at0[0], at0[2], 61), r2 = hash01(at0[2], at0[0], 67);
      const s = p * (i + 0.5) + (plain ? (r2 - 0.5) * p * (great ? 0.2 : 0.12) : 0), tw = tw0 * (great ? 0.88 + 0.26 * hash01(at0[0], at0[2], 71) : 1), h = !plain ? h0 : h0 * (r1 > 0.96 ? 0.5 : 0.88 + 0.16 * r2);
      const prof = kind === 'step' ? [[-tw / 2, 0], [-tw / 2, h * 0.5], [-tw / 5, h * 0.5], [-tw / 5, h], [tw / 5, h], [tw / 5, h * 0.5], [tw / 2, h * 0.5], [tw / 2, 0]]
        : kind === 'swallow' ? [[-tw / 2, 0], [-tw / 2, h * 1.2], [0, h * 0.75], [tw / 2, h * 1.2], [tw / 2, 0]]
          : great0 ? [[-tw / 2, 0], [-tw / 2, h * 0.5], ...(detail ? [[-tw * 0.43, h * 0.75], [-tw * 0.25, h * 0.93], [0, h], [tw * 0.25, h * 0.93], [tw * 0.43, h * 0.75]] : [[-tw * 0.32, h * 0.88], [0, h], [tw * 0.32, h * 0.88]]), [tw / 2, h * 0.5], [tw / 2, 0]]
            : cheap ? [[-tw / 2, 0], [-tw * 0.36, h * 0.95], [tw * 0.36, h * 0.95], [tw / 2, 0]] : [[-tw / 2, 0], [-tw / 2, h], [tw / 2, h], [tw / 2, 0]];
      const front = prof.map(([u, v]) => w.at(s + u, y + v, 0)), back = prof.map(([u, v]) => w.at(s + u, y + v, -th2));
      const mid = w.at(s, y, 0), midB = w.at(s, y, -th2);
      S.fan([mid, ...front], w.out, c, w.sh);
      S.fan([midB, ...back], w.out.map((v) => -v), c, 0.3);
      if (great0) {   // all the way round: a light top, a side in the shade, the far edge in pen too
        for (let k = 0; k + 1 < prof.length; k++) { const du = prof[k + 1][0] - prof[k][0], dv = prof[k + 1][1] - prof[k][1], l = Math.hypot(du, dv) || 1, side = Math.abs(dv) / l; S.quad(front[k], front[k + 1], back[k + 1], back[k], [(-dv / l) * w.dir[0], du / l, (-dv / l) * w.dir[2]], dim(c, side > 0.8 ? 0.8 : 1.03), side > 0.8 ? 0.55 : 0); }
        S.loop(front, 'side', false);
        if (detail) S.loop(back, 'fine', false);
        if (detail) for (const k of [1, prof.length - 2]) S.ink(front[k], back[k], 'fine');
        continue;
      }
      if (detail) for (let k = 1; k + 2 < prof.length; k++) if (Math.abs(prof[k][1] - prof[k + 1][1]) < 0.01 || kind === 'swallow') S.quad(front[k], front[k + 1], back[k + 1], back[k], UP, c, 0);
      if (detail && kind !== 'swallow') for (let k = 0; k + 1 < prof.length; k++) if (Math.abs(prof[k][0] - prof[k + 1][0]) < 0.01) S.quad(front[k], front[k + 1], back[k + 1], back[k], w.dir.map((v) => v * Math.sign(prof[k][0])), c, 0.15);   // their sides: seen along the wall a tooth was an empty outline
      if (detail) { const up = h * 0.12; front[0][1] += up; front[front.length - 1][1] += up; }   // the pen starts a little over the foot: it ran on down into the wall (Babylon; Mac, check 70)
      if (detail || i % 2 === 0) S.loop(detail ? front : [front[1], front[front.length - 2]], 'fine', false);
    }
  };

  /** A block over a ring of [a, b], with a top. */
  /** How far a part stands out over the one it rests on: a gallery, a minaret's balcony. */
  const standsOut = (o, r) => {
    let under = 0;
    for (const q of mon.parts ?? []) if ((q.t === 'box' || q.t === 'cyl' || q.t === 'iwan') && Math.abs((q.a ?? 0) - (o.a ?? 0)) < 0.3 && Math.abs((q.b ?? 0) - (o.b ?? 0)) < 0.3 && (q.y0 ?? 0) < o.y0 - 0.5 && q.y1 >= o.y0 - 0.2) under = Math.max(under, q.t === 'cyl' ? q.r1 ?? q.r : Math.min(q.la, q.lb) / 2);
    return under && r - under > 0.25 && r - under < 4 ? r - under : 0;
  };
  /**
   * A row of small arches that carries what stands out over it: from the wall (o0 out of w) at y0 up to o1 at y1; `face`: and a
   * plain course over them, up to there.
   */
  const corbels = (w, y0, y1, o0, o1, c, pitch = 1.1) => {
    const k = Math.max(1, Math.round(w.len / pitch));
    S.quad(w.at(0, groundY + y0, o0), w.at(w.len, groundY + y0, o0), w.at(w.len, groundY + y1, o1), w.at(0, groundY + y1, o1), [w.out[0], -0.2, w.out[2]], c, 0, MAT.corbels, [[0, 0], [k, 0], [k, 1], [0, 1]]);
  };
  /** A moulding along a wall: a course that stands out, its shade under it. */
  const moulding = (w, y, h, d, c) => {
    const A = (s, v, q) => w.at(s, groundY + y + v, q);
    S.quad(A(-d, 0, d), A(w.len + d, 0, d), A(w.len + d, h, d), A(-d, h, d), w.out, c, 0, MAT.stone);
    S.quad(A(-d, h, 0), A(w.len + d, h, 0), A(w.len + d, h, d), A(-d, h, d), UP, c, 0, MAT.stone);
    S.quad(A(0, -h * 0.9, 0.03), A(w.len, -h * 0.9, 0.03), A(w.len, 0, 0.03), A(0, 0, 0.03), w.out, dim(c, 0.72), 0.5, MAT.stone);
    S.ink(A(-d, 0, d), A(w.len + d, 0, d), 'fine'); S.ink(A(-d, h, d), A(w.len + d, h, d), 'fine');
  };
  /** A tiled band (writing, or `kind`) along a wall. x0: where the writing starts, so it runs on round a tower. */
  const frieze = (w, f, x0 = 0) => {
    const A = (s, y) => w.at(s, groundY + y, 0.1);
    S.quad(A(0, f.y), A(w.len, f.y), A(w.len, f.y + f.h), A(0, f.y + f.h), w.out, f.c ?? '#2c5fa8', 0, MAT.tile, f.kind == null || f.kind === 1 ? tileUv(1, x0 / f.h, (x0 + w.len) / f.h, 0, 1) : tileUv(f.kind, x0, x0 + w.len, 0, f.h));
    S.ink(A(0, f.y), A(w.len, f.y), 'fine'); S.ink(A(0, f.y + f.h), A(w.len, f.y + f.h), 'fine');
  };
  /** The slabs of a stone floor (four corners, level): rows across its short side, the joints of each row out of step with the last. Only in
   *  patches: with every joint drawn a long flat top seen along the ground was a dark grid (Constantinople's baths, Mac check 34). */
  const slabs = (q) => {
    const dist = (p, r) => Math.hypot(r[0] - p[0], r[2] - p[2]), [a, b, d, e] = dist(q[0], q[1]) >= dist(q[1], q[2]) ? q : [q[1], q[2], q[3], q[0]];
    const long = dist(a, b), wide = dist(b, d);
    if (wide < 2 || long * wide > 900) return;
    const rows = Math.min(8, Math.max(2, Math.round(wide / 1.5))), cols = Math.min(14, Math.max(2, Math.round(long / 2.4)));
    const at = (u, v) => [0, 1, 2].map((i) => (a[i] + (b[i] - a[i]) * u) * (1 - v) + (e[i] + (d[i] - e[i]) * u) * v + (i === 1 ? 0.02 : 0));
    const drawn = (r, k) => Math.sin(k * 0.9 + a[0] * 0.7) + Math.sin(r * 1.3 + k * 0.35 + a[2] * 0.9) > 0.45;
    const joint = (r, k) => Math.min(1, Math.max(0, (k + (r % 2 ? 0.28 : -0.2)) / cols));
    for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
      if (!drawn(r, k)) continue;
      if (r) S.ink(at(joint(r, k), r / rows), at(joint(r, k + 1), r / rows), 'hair');
      if (k) S.ink(at(joint(r, k), r / rows), at(joint(r, k), (r + 1) / rows), 'hair');
    }
  };
  const block = (ring, y0, y1, c, o = {}) => {
    const n = ring.length, w0 = foot(y0);
    const ctr = ring.reduce((s, p) => [s[0] + p[0] / n, s[1] + p[1] / n], [0, 0]), inside = P2(...ctr);
    const top = ring.map((p) => P(p[0], p[1], y1)), mat = o.mat ?? (o.tile ? MAT.tile : stuff(c)), plain = mat !== MAT.ashlar || o.marks === false || o.roofless || o.noCorner;
    const wins = [].concat(o.win ?? []), out = plain ? 0 : standsOut({ ...o, y0 }, Math.min(o.la ?? 0, o.lb ?? 0) / 2);
    for (let i = 0; i < n; i++) {
      const w = wallFrame(P2(...ring[i]), P2(...ring[(i + 1) % n]), inside);
      S.quad(w.at(0, groundY + w0), w.at(w.len, groundY + w0), w.at(w.len, groundY + y1), w.at(0, groundY + y1), w.out, c, 0, mat, ...(o.tile ? [tileUv(0, 0, w.len, w0, y1)] : []));
      for (const f of o.frieze ?? []) if (detail || f.h > 1.5) frieze(w, f);
      if (!o.noCorner) S.ink(w.at(0, groundY + y0), w.at(0, groundY + y1), 'corner');
      if (y0 > 0.01) S.ink(w.at(0, groundY + y0), w.at(w.len, groundY + y0), o.pen ?? 'fine');
      if (!o.faces || o.faces.includes(i)) windows(w, o.win, y1, o.hole);
      if (out) corbels(w, y0 - out * 1.3, y0, -out, 0, dim(c, 0.98), Math.min(2, Math.max(0.8, out)));
      if (detail && !plain && w.len > 4 && y1 - y0 > 6) {
        // a cornice under the top, a string course under the first tall row of windows
        moulding(w, y1 - 0.62, 0.34, 0.2, dim(c, 1.03));
        const row = wins.flatMap((k) => [].concat(k.y).map((y) => y - 0.55)).filter((y) => y > y0 + 3 && y < y1 - 3).sort((p, q) => p - q);
        for (const y of row.slice(0, 2)) if (!wins.some((k) => [].concat(k.y).some((v) => y + 0.4 > v - 0.3 && y - 0.3 < v + k.h))) moulding(w, y, 0.26, 0.12, dim(c, 1.02));
      }
      if (o.bands) for (let y = y0 + o.bands.step; y < y1 - 0.3; y += o.bands.step) S.quad(w.at(0, groundY + y, 0.02), w.at(w.len, groundY + y, 0.02), w.at(w.len, groundY + y + o.bands.h, 0.02), w.at(0, groundY + y + o.bands.h, 0.02), w.out, o.bands.c, 0);
      if (o.pilasters) { const k = Math.max(1, Math.round(w.len / o.pilasters.step)), pw = o.pilasters.w; for (let j = 0; j <= k; j++) { const s = Math.min(w.len - pw / 2, Math.max(pw / 2, (w.len * j) / k)), d = o.pilasters.d ?? 0.7; const A = (u, y, q) => w.at(s + u, groundY + y, q); S.quad(A(-pw / 2, w0, d), A(pw / 2, w0, d), A(pw / 2, y1, d), A(-pw / 2, y1, d), w.out, c, 0, MAT.ashlar); for (const e of [-1, 1]) S.quad(A((e * pw) / 2, w0, 0), A((e * pw) / 2, w0, d), A((e * pw) / 2, y1, d), A((e * pw) / 2, y1, 0), w.dir.map((v) => v * e), c, 0.2, MAT.stone); S.quad(A(-pw / 2, y1, 0), A(pw / 2, y1, 0), A(pw / 2, y1, d), A(-pw / 2, y1, d), UP, c, 0); S.ink(A(-pw / 2, y0, d), A(-pw / 2, y1, d), 'fine'); S.ink(A(pw / 2, y0, d), A(pw / 2, y1, d), 'fine'); } }
      if (o.merlon && (!o.merlonOn || o.merlonOn.includes(i))) merlons(w, groundY + y1, o.merlon === true ? 'square' : o.merlon, dim(c, 1.02));
      S.ink(w.at(0, groundY + y1), w.at(w.len, groundY + y1), o.pen ?? 'side');
    }
    if (!o.open && mat === MAT.timber && n === 4) S.quad(...top, UP, dim(c, 1.05), 0, mat);
    else if (!o.open && planted(o.c)) S.fan(top, UP, o.c, 0, MAT.garden, ring.map((p) => [300 + p[0] - ctr[0], 300 + p[1] - ctr[1]]));
    else if (!o.open) {
      // a bare stone top (a platform, an arch, a statue's base): a tone under the walls' own, and its slabs in fine pen
      const bare = !o.rc && (o.roof ?? 'flat') === 'flat' && mat === MAT.ashlar;
      S.fan(top, UP, o.rc && (o.roof ?? 'flat') === 'flat' ? o.rc : dim(c, bare ? 0.9 : 1.03), 0, MAT.stone);
      if (bare && detail && n === 4) slabs(top);
    }
  };
  const rect = (a, b, la, lb, turn = 0, grow = 0) => {
    const t = (turn * Math.PI) / 180, ct = Math.cos(t), st = Math.sin(t);
    return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => { const u = i * (la / 2 + grow), v = j * (lb / 2 + grow); return [a + u * ct - v * st, b + u * st + v * ct]; });
  };
  const slope = (pts, c, ruv = true) => {
    // a roof plane: pts[0], pts[1] its eave
    const fr = slopeFrame(pts[0], pts[1], pts[2]);
    S.fan(pts, UP, c, 0, ruv ? MAT.roof : MAT.plaster, pts.map((p) => fr.uv(p)));
    S.loop(pts, 'ridge');
    S.ink(pts[0], pts[1], 'eave');
  };
  const roofOver = (o, y1, c) => {
    const kind = o.roof ?? 'flat';
    if (kind === 'flat') return;
    const g = o.over ?? 0.5, r = rect(o.a, o.b, o.la, o.lb, o.turn, g), h = o.rise ?? Math.min(o.la, o.lb) * 0.25, rc = o.rc ?? '#e0986c';
    const up = o.climb ?? (() => 0);   // climb: how much higher the roof lies at [a, b] (a roof that goes up with its ramp)
    const e = r.map((p) => P(p[0], p[1], y1 - 0.05 + up(p)));
    const mid = (p, q, y) => P((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, y + (up(p) + up(q)) / 2);
    const tiled = o.tiled !== false;
    if (kind === 'pyramid') { const t = P(o.a, o.b, y1 + h); for (let i = 0; i < 4; i++) slope([e[i], e[(i + 1) % 4], t], rc, tiled); return; }
    if (kind === 'lean') { const up = [P(r[2][0], r[2][1], y1 + h), P(r[3][0], r[3][1], y1 + h)]; slope([e[0], e[1], up[0], up[1]], rc, tiled); S.tri(e[1], e[2], up[0], fbv(1), c); S.tri(e[0], e[3], up[1], fbv(-1), c); return; }
    const alongA = kind === 'gable' || (kind === 'hip' && o.la >= o.lb);   // the ridge runs along a
    const q = alongA ? [0, 1, 2, 3] : [1, 2, 3, 0];
    const E = q.map((i) => e[i]), R = q.map((i) => r[i]);
    let m0 = mid(R[3], R[0], y1 + h), m1 = mid(R[1], R[2], y1 + h);
    if (kind === 'hip') { const L = alongA ? o.la : o.lb, W = alongA ? o.lb : o.la, k = Math.min(0.5, W / 2 / L); const lerp = (p, s, t) => p.map((v, i) => v + (s[i] - v) * t); [m0, m1] = [lerp(m0, m1, k), lerp(m1, m0, k)]; }
    slope([E[0], E[1], m1, m0], rc, tiled);
    slope([E[2], E[3], m0, m1], rc, tiled);
    if (kind === 'hip') { slope([E[1], E[2], m1], rc, tiled); slope([E[3], E[0], m0], rc, tiled); }
    else for (const [p, s, m, sg] of [[E[1], E[2], m1, 1], [E[3], E[0], m0, -1]]) { S.tri(p, s, m, dirv(alongA, sg, o.turn), o.gc ?? c, 0, o.mat ?? MAT.stone, o.mat === MAT.timber ? [p, s, m].map((v) => [v[1] - p[1], Math.hypot(v[0] - p[0], v[2] - p[2])]) : null); S.ink(p, m, 'side'); S.ink(s, m, 'side'); }
  };
  const dirv = (alongA, sg, turn = 0) => { const t = (turn * Math.PI) / 180, u = alongA ? [Math.cos(t), Math.sin(t)] : [-Math.sin(t), Math.cos(t)]; return [(fa[0] * u[0] + fb[0] * u[1]) * sg, 0, (fa[1] * u[0] + fb[1] * u[1]) * sg]; };
  const fbv = (sg) => [fa[0] * sg, 0, fa[1] * sg];

  const circle = (a, b, r, n, from = 0, to = TAU) => Array.from({ length: n + (to - from < TAU - 0.01 ? 1 : 0) }, (_, i) => { const t = from + ((to - from) * i) / n; return [a + Math.cos(t) * r, b + Math.sin(t) * r]; });
  const profile = (shape, r, h, m) => Array.from({ length: m + 1 }, (_, i) => {
    const t = i / m;
    if (shape === 'pointed') { const s = t * 0.5 * Math.PI; return [r * Math.pow(Math.cos(s), 0.8), h * (0.86 * Math.sin(s) + 0.14 * t * t)]; }
    if (shape === 'bulb') { const s = t * Math.PI * 0.5; return [r * (Math.cos(s) ** 0.75) * (1 + 0.13 * Math.sin(Math.min(1, t * 2.2) * Math.PI)), h * (0.84 * Math.sin(s) ** 0.95 + 0.16 * t ** 3)]; }
    return [r * Math.cos((t * Math.PI) / 2), h * Math.sin((t * Math.PI) / 2)];
  });

  const make = {
    box(o) {
      block(rect(o.a, o.b, o.la, o.lb, o.turn), o.y0, o.y1, o.c, o);
      roofOver(o, o.y1, o.c);
    },
    ramp(o) {   // a slip of planks: along a from y0 to y1
      const t = ((o.turn ?? 0) * Math.PI) / 180, ct = Math.cos(t), st = Math.sin(t), h = o.la / 2, w = o.lb / 2, d = o.d ?? 0.35;
      const Q = (s, v, y) => P(o.a + s * ct - v * st, o.b + s * st + v * ct, y), c0 = P2(o.a, o.b);
      const top = [Q(-h, -w, o.y0), Q(h, -w, o.y1), Q(h, w, o.y1), Q(-h, w, o.y0)];
      S.quad(...top, UP, o.c, 0, stuff(o.c));
      const s0 = o.y0 < 0 && o.y1 > 0.1 ? -h + (o.la * (0.1 - o.y0)) / (o.y1 - o.y0) : -h, dry = [Q(s0, -w, 0.1), top[1], top[2], Q(s0, w, 0.1)];   // no pen on what lies under water: it showed through as loose lines
      if (s0 > -h) { S.ink(dry[0], dry[1], 'fine'); S.ink(dry[1], dry[2], 'fine'); S.ink(dry[2], dry[3], 'fine'); } else S.loop(top, 'fine');
      for (const [i, j] of [[0, 1], [2, 3], [1, 2]]) { const p = top[i], q = top[j], lo = (r) => [r[0], r[1] - d, r[2]], f = wallFrame([p[0], p[2]], [q[0], q[2]], c0); S.quad(lo(p), lo(q), q, p, f.out, dim(o.c, 0.9), 0.3, stuff(o.c)); }
    },
    poly(o) { block(o.pts, o.y0, o.y1, o.c, o); },
    cyl(o) {
      const n = o.n ?? 12, r1 = o.r1 ?? o.r, turn = ((o.turn ?? (180 / n)) * Math.PI) / 180;
      const lo = circle(o.a, o.b, o.r, n, turn, turn + TAU), hi = circle(o.a, o.b, r1, n, turn, turn + TAU), w0 = foot(o.y0);
      const c0 = P2(o.a, o.b), sol = stuff(o.c) === MAT.ashlar, out = sol ? standsOut(o, o.r) : 0;
      // under a cap or a parapet of a stout tower a row of small arches, and a course over them that stands out
      const crown = sol && !out && o.r > 3 && r1 === o.r && o.y1 - o.y0 > 10 && (o.merlon || (mon.parts ?? []).some((q) => q.t === 'cone' && (q.a ?? 0) === o.a && (q.b ?? 0) === o.b && Math.abs(q.y0 - o.y1) < 0.3));
      // a tower on a wall (`along`: the wall's direction): a line down each side just clear of the wall, and shade on one flank
      const seam = o.along == null ? null : Math.round((((o.along - turn) % TAU) + TAU) % TAU / (TAU / n)) % n, half = Math.round(n / 2);
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n, w = wallFrame(P2(...lo[i]), P2(...lo[j]), c0), off = seam == null ? n : (i - seam + n) % n;
        S.quad(P(lo[i][0], lo[i][1], w0), P(lo[j][0], lo[j][1], w0), P(hi[j][0], hi[j][1], o.y1), P(hi[i][0], hi[i][1], o.y1), w.out, o.c, seam != null && (off < n / 6 || off >= n - n / 6) ? 0.55 : 0, o.tile ? MAT.tile : stuff(o.c), ...(o.tile ? [tileUv(o.tile === 'scrolls' ? 3 : 2, i * w.len, (i + 1) * w.len, w0, o.y1), (p) => { const x = p[0] - c0[0], z = p[2] - c0[1], l = Math.hypot(x, z) || 1; return [x / l, 0, z / l]; }] : []));
        for (const f of o.frieze ?? []) if (detail || f.h > 1.5) frieze(w, f, i * w.len);
        if (out) corbels(w, o.y0 - out * 1.2, o.y0, -out, 0, dim(o.c, 0.98), Math.max(0.6, w.len / Math.max(1, Math.round(w.len / 0.8))));
        if (crown) { corbels(w, o.y1 - 2.3, o.y1 - 1.2, 0.02, 0.42, o.c, w.len / Math.max(1, Math.round(w.len / 1.2))); S.quad(w.at(-0.1, groundY + o.y1 - 1.2, 0.42), w.at(w.len + 0.1, groundY + o.y1 - 1.2, 0.42), w.at(w.len + 0.1, groundY + o.y1, 0.42), w.at(-0.1, groundY + o.y1, 0.42), w.out, o.c, 0, MAT.ashlar); S.ink(w.at(-0.1, groundY + o.y1 - 1.2, 0.42), w.at(w.len + 0.1, groundY + o.y1 - 1.2, 0.42), 'fine'); }
        if (seam != null && [1, half - 1, half + 1, n - 1].includes(off)) S.ink(P(lo[i][0], lo[i][1], w0), P(hi[i][0], hi[i][1], o.y1), 'corner');
        else if (n <= 8) S.ink(P(lo[i][0], lo[i][1], o.y0), P(hi[i][0], hi[i][1], o.y1), 'fine');
        S.ink(P(hi[i][0], hi[i][1], o.y1), P(hi[j][0], hi[j][1], o.y1), o.pen ?? 'side');
        if (o.y0 > 0.01) S.ink(P(lo[i][0], lo[i][1], o.y0), P(lo[j][0], lo[j][1], o.y0), 'fine');
        if (o.win && (o.every ? i % o.every === 0 : true)) windows(w, o.win, o.y1);
        if (o.merlon) merlons(wallFrame(P2(...hi[i]), P2(...hi[j]), c0), groundY + o.y1, o.merlon === true ? 'square' : o.merlon, dim(o.c, 1.02), 0.4);
      }
      S.fan(hi.map((p) => P(p[0], p[1], o.y1)), UP, dim(o.c, o.merlon && o.r > 4 ? 0.86 : 1.03), 0, MAT.stone);   // the floor behind the teeth lies in their shade: lighter than they are, it read as white stripes
    },
    dome(o) {
      const n = o.n ?? 16, m = o.m ?? 5, pr = profile(o.shape ?? 'round', o.r, o.h, m);
      const half = o.half !== undefined, f0 = ((o.turn ?? 0) * Math.PI) / 180, f = half ? ((o.half + 90) * Math.PI) / 180 : f0, to = half ? f + Math.PI : f + TAU, k = half ? Math.ceil(n / 2) : n;
      const rings = pr.map(([r, y]) => circle(o.a, o.b, r, k, f, to).map((p) => P(p[0], p[1], o.y0 + y)));
      const ctr = P(o.a, o.b, o.y0);
      const N = half ? k : n, turnOut = (p) => { const x = p[0] - ctr[0], y = Math.max(0, (p[1] - ctr[1]) * (o.r / o.h) * 0.9), z = p[2] - ctr[2], l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
      for (let i = 0; i < m; i++) for (let j = 0; j < N; j++) {
        const q = half ? j + 1 : (j + 1) % n, a = rings[i][j], b = rings[i][q], c = rings[i + 1][q], d = rings[i + 1][j];
        const hint = [(a[0] + b[0]) / 2 - ctr[0], (pr[i][1] + 0.01) * 0.6, (a[2] + b[2]) / 2 - ctr[2]];
        const col = o.stripe && j % 2 ? o.stripe : o.c;
        if (clay(col)) {   // look2/roofs: a tiled dome (Florence) is penned tile by tile, as every roof
          const fr = slopeFrame(a, b, [(c[0] + d[0]) / 2, (c[1] + d[1]) / 2, (c[2] + d[2]) / 2]), up = pr[i][1] * 1.2;
          S.fan([a, b, c, d], hint, col, 0, MAT.roof, [a, b, c, d].map((p) => { const t = fr.uv(p); return [t[0] + j * fr.len, t[1] + up]; }));
        } else if (o.tile) S.quad(a, b, c, d, hint, col, 0, MAT.tile, tileUv(3, (j * 60) / n, ((j + 1) * 60) / n, pr[i][1] + 0.3 * o.r * (i / m), pr[i + 1][1] + 0.3 * o.r * ((i + 1) / m)), turnOut);
        else if (o.courses) S.quad(a, b, c, d, hint, col, 0, MAT.tile, tileUv(4, (j / n) * TAU * o.r, ((j + 1) / n) * TAU * o.r, (i / m) * 1.4 * o.r, ((i + 1) / m) * 1.4 * o.r), turnOut);   
        else S.quad(a, b, c, d, hint, col, 0, MAT.stone);
      }
      const ribs = o.ribs ?? (detail ? 8 : 6);
      for (let r = 0; r < ribs; r++) { const j = Math.round((r * N) / ribs) % (half ? N + 1 : n); for (let i = 0; i < m; i++) S.ink(rings[i][j], rings[i + 1][j], o.ribs ? 'corner' : 'fine'); }
      if (o.ribc) for (let r = 0; r < ribs; r++) {   // stone ribs laid over the shell (the cathedral of Florence)
        const f = f0 + (r * TAU) / ribs, hw = (o.ribw ?? 1) / 2, L = pr.map(([q, y]) => [-1, 1].map((e) => { const a = Math.cos(f) * (q + 0.25) - Math.sin(f) * hw * e, b = Math.sin(f) * (q + 0.25) + Math.cos(f) * hw * e; return P(o.a + a, o.b + b, o.y0 + y + 0.1); }));
        for (let i = 0; i < m; i++) { const hint = [L[i][0][0] - ctr[0], 0.5, L[i][0][2] - ctr[2]]; S.quad(L[i][0], L[i][1], L[i + 1][1], L[i + 1][0], hint, ink3(o.ribc), 0, MAT.stone); for (const e of [0, 1]) S.ink(L[i][e], L[i + 1][e], 'fine'); }
      }
      // the outline of a dome changes with the eye: a pen line up every flank keeps it drawn from any side
      if (!o.ribs && !o.tile && !o.courses && detail) for (let j = 0; j < N; j++) S.ink(rings[0][j], rings[1][j], 'fine');
      S.loop(rings[0], 'side', !half);
      if (o.finial) { const t = P(o.a, o.b, o.y0 + o.h), u = P(o.a, o.b, o.y0 + o.h + o.finial); S.ink(t, u, 'landmark'); }
    },
    cone(o) {
      const n = o.n ?? 12, lo = circle(o.a, o.b, o.r, n).map((p) => P(p[0], p[1], o.y0)), t = P(o.a, o.b, o.y0 + o.h), c0 = P(o.a, o.b, o.y0);
      for (let i = 0; i < n; i++) { const a = lo[i], b = lo[(i + 1) % n]; const hint = [(a[0] + b[0]) / 2 - c0[0], 0.3 * o.r, (a[2] + b[2]) / 2 - c0[2]];
        if (o.cloth != null) { const x = o.cloth * 8 + ((i * 1.3) % 6), l = 1.25; S.tri(a, b, t, hint, o.c, 0, MAT.cloth, [[x, 0.98], [x + l, 0.98], [x + l / 2, 0]]); S.ink(a, t, 'fine'); S.ink(a, b, 'fine'); const f = (p) => [p[0], p[1] - 0.32, p[2]]; S.quad(a, b, f(b), f(a), [hint[0], 0, hint[2]], o.c, 0, MAT.cloth, [[x, 1], [x + l, 1], [x + l, 2], [x, 2]]); continue; }
        if (o.r > 2 && (clay(o.c) || slate(o.c))) { const fr = slopeFrame(a, b, t); S.fan([a, b, t], hint, o.c, 0, MAT.roof, [a, b, t].map((p) => { const q = fr.uv(p); return [q[0] + i * fr.len, q[1]]; })); }   // look2/roofs: a tower's cap in tile or slate
        else S.tri(a, b, t, hint, o.c, 0, MAT.stone); S.ink(a, b, 'side'); if (n <= 8 || i % 3 === 0) S.ink(a, t, 'fine'); }
    },
    plate(o) {
      const t = ((o.turn ?? 0) * Math.PI) / 180, ct = Math.cos(t), st = Math.sin(t), h = (o.d ?? 0.3) / 2, y0 = o.y ?? 0, n = o.pts.length;
      const Q = ([s, y], v) => P(o.a + s * ct - v * st, o.b + s * st + v * ct, y0 + y), dir = (x, z) => [fa[0] * x + fb[0] * z, 0, fa[1] * x + fb[1] * z];
      const V = o.pts.map(([x, y]) => new THREE.Vector2(x, y)), F = THREE.ShapeUtils.triangulateShape(V, []), cw = THREE.ShapeUtils.isClockWise(V) ? -1 : 1;
      for (const e of o.face ? [o.face] : [-1, 1]) { const out = dir(-st * e, ct * e); for (const f of F) S.tri(...f.map((i) => Q(o.pts[i], e * h)), out, o.c, 0, MAT.tomb, f.map((i) => o.pts[i])); if (detail && o.pen !== false) S.loop(o.pts.map((q) => Q(q, e * (h + (o.face ? 0.004 : 0.01)))), o.pen ?? 'fine'); }
      if (h > 0.05) for (let i = 0; i < n; i++) { const p = o.pts[i], q = o.pts[(i + 1) % n], x = (q[1] - p[1]) * cw, y = -(q[0] - p[0]) * cw, d = dir(ct * x, st * x); S.quad(Q(p, -h), Q(q, -h), Q(q, h), Q(p, h), [d[0], y, d[2]], o.c, 0.1, MAT.tomb, [[0, 0], [1, 0], [1, 1], [0, 1]]); }
    },
    pane(o) { slope(o.pts.map((p) => P(...p)), o.c); },
    turned(o) {
      // its normals run round it (MAT.tombRound): one shaft in one light, no courses and no line at every face
      const n = detail ? o.n ?? 20 : 8, rings = o.p.map(([r, y]) => circle(o.a, o.b, r, n).map((q) => P(q[0], q[1], y <= 0.01 ? foot(y) : y))), c0 = P2(o.a, o.b);
      const round = (p) => { const x = p[0] - c0[0], z = p[2] - c0[1], l = Math.hypot(x, z) || 1; return [x / l, 0, z / l]; };
      for (let k = 0; k + 1 < rings.length; k++) {
        const [r0, y0] = o.p[k], [r1, y1] = o.p[k + 1];
        if (!detail && Math.abs(y1 - y0) < 0.35) continue;
        const level = Math.abs(y1 - y0) < 0.02, m = (TAU * Math.max(r0, r1)) / n;
        for (let i = 0; i < n; i++) {
          const j = (i + 1) % n, a = rings[k][i], b = rings[k][j], c = rings[k + 1][j], d = rings[k + 1][i], hint = round([(a[0] + b[0]) / 2, 0, (a[2] + b[2]) / 2]);
          if (level) S.quad(a, b, c, d, r1 < r0 ? UP : DOWN, o.c, 0, MAT.stone);
          else S.quad(a, b, c, d, hint, o.c, 0, MAT.tombRound, [[i * m, y0], [(i + 1) * m, y0], [(i + 1) * m, y1], [i * m, y1]], round);
        }
      }
      for (const [k, q] of o.p.entries()) if (q[2] && (detail || q[2] > 1)) for (let i = 0; i < n; i++) S.ink(rings[k][i], rings[k][(i + 1) % n], q[2] > 1 ? 'side' : 'fine');
      const last = o.p.length - 1;
      if (o.flutes && detail) for (let k = 0; k < last; k++) if (o.p[k + 1][1] - o.p[k][1] > 2) for (let i = 0; i < o.flutes; i++) { const t = ((i + 0.5) * TAU) / o.flutes, at = ([r, y]) => P(o.a + Math.cos(t) * (r + 0.01), o.b + Math.sin(t) * (r + 0.01), y); S.ink(at(o.p[k]), at(o.p[k + 1]), 'hair'); }
      if (o.p[last][0] > 0.05) S.fan(rings[last], UP, dim(o.c, 1.03), 0, MAT.stone);
    },
    wreath(o) {
      const h = (o.h ?? 0.7) / 2, n = o.n ?? 20, out = h * 0.55;
      make.turned({ a: o.a, b: o.b, c: o.c, n, p: [[o.r, o.y - h, 1], [o.r + out, o.y - h * 0.45], [o.r + out, o.y + h * 0.45], [o.r, o.y + h, 1]] });
      if (!detail) return;
      // its leaves: strokes that all lean one way round, two to a face
      const at = (t, r, y) => P(o.a + Math.cos(t) * r, o.b + Math.sin(t) * r, y), step = TAU / (n * 1.5);
      for (let i = 0; i < n * 1.5; i++) { const t = i * step; S.ink(at(t, o.r + out + 0.02, o.y - h * 0.5), at(t + step * 0.8, o.r + out + 0.02, o.y), 'hair'); S.ink(at(t, o.r + out + 0.02, o.y + h * 0.5), at(t + step * 0.8, o.r + out + 0.02, o.y), 'hair'); }
    },
    capital(o) {
      const H = o.y1 - o.y0, slab = H * 0.14, top = o.y1 - slab, wide = o.r * 1.32, n = o.n ?? 16;
      make.turned({ a: o.a, b: o.b, c: o.c, n, p: [[o.r * 1.1, o.y0, 1], [o.r * 1.1, o.y0 + H * 0.06, 1], [o.r * 0.98, o.y0 + H * 0.08], [o.r * 1.02, o.y0 + H * 0.5], [o.r * 1.22, top]] });
      make.box({ a: o.a, b: o.b, la: wide * 2, lb: wide * 2, turn: 0, y0: top, y1: o.y1, c: o.c, marks: false, noCorner: true, pen: 'side' });
      if (!detail) return;
      const at = (t, r, y) => P(o.a + Math.cos(t) * r, o.b + Math.sin(t) * r, y);
      // two rows of leaves, each bent out at its tip, the upper row between the lower
      for (const [row, y0, y1, bend] of [[0, 0.07, 0.42, 0.3], [1, 0.1, 0.7, 0.36]]) for (let i = 0; i < 8; i++) {
        const t = ((i + row / 2) * TAU) / 8, g = TAU / 21, r0 = o.r * (row ? 1.03 : 1.06), ya = o.y0 + H * y0, yb = o.y0 + H * y1, ym = ya + (yb - ya) * 0.72;
        const a = at(t - g, r0, ya), b = at(t + g, r0, ya), c = at(t + g * 0.8, r0 + o.r * 0.1, ym), d = at(t - g * 0.8, r0 + o.r * 0.1, ym), tip = at(t, r0 + o.r * bend, yb), drop = at(t, r0 + o.r * (bend + 0.08), yb - H * 0.09);
        const hint = [tip[0] - at(t, 0, 0)[0], 0.2, tip[2] - at(t, 0, 0)[2]];
        S.quad(a, b, c, d, hint, o.c, 0, MAT.tomb, [[0, 0], [g * o.r, 0], [g * o.r, 1], [0, 1]]); S.tri(d, c, tip, hint, o.c, 0, MAT.tomb); S.tri(d, c, drop, hint, dim(o.c, 0.86), 0.3, MAT.tomb);
        if (o.r < 0.8) { S.ink(a, tip, 'hair'); continue; }   // a small head: every leaf in full was a black knot
        S.ink(a, d, 'fine'); S.ink(b, c, 'fine'); S.ink(d, tip, 'fine'); S.ink(c, tip, 'fine'); S.ink(at(t, r0 + 0.03, ya), at(t, r0 + o.r * 0.12, ym), 'hair');
      }
      // the scrolls: a stalk from between the leaves to each corner of the slab
      for (let i = 0; i < 4; i++) { const t = TAU / 8 + (i * TAU) / 4, r = wide * 1.3, y = top - H * 0.1; for (const e of [-1, 1]) { const p = at(t + e * 0.42, o.r * 1.12, o.y0 + H * 0.6), q = at(t + e * 0.05, r, y), u = at(t, r * 0.98, y - H * 0.1); S.tri(p, q, u, [q[0] - at(t, 0, 0)[0], 0.1, q[2] - at(t, 0, 0)[2]], o.c, 0, MAT.tomb); if (o.r < 0.8) continue; S.ink(p, q, 'fine'); S.ink(p, u, 'fine'); S.ink(q, u, 'fine'); } }
    },
    arcade(o) {
      const L = Math.hypot(o.a1 - o.a0, o.b1 - o.b0), ux = (o.a1 - o.a0) / L, uz = (o.b1 - o.b0) / L, d = (o.d ?? 1.2) / 2;
      const ring = [[o.a0 - uz * d, o.b0 + ux * d], [o.a1 - uz * d, o.b1 + ux * d], [o.a1 + uz * d, o.b1 - ux * d], [o.a0 + uz * d, o.b0 - ux * d]];
      const bay = L / o.bays, w = o.w ?? bay * 0.66, h = o.oh ?? (o.y1 - o.y0) * 0.78;
      block(ring, o.y0, o.y1, o.c, { faces: [0, 2], merlon: o.merlon, win: { n: o.bays, w, h, y: o.y0 + 0.02, step: bay, edge: 0, shape: o.shape ?? 'round', c: o.oc, frame: o.frame, stripe: o.stripe } });
    },
    cols(o) {
      const n = o.n, r = o.r ?? 0.5;
      for (let i = 0; i < n; i++) {
        const t = n > 1 ? i / (n - 1) : 0, a = o.a0 + (o.a1 - o.a0) * t, b = o.b0 + (o.b1 - o.b0) * t, k = detail ? 7 : 4;
        const lo = circle(a, b, r, k), hi = circle(a, b, r * 0.86, k), c0 = P2(a, b);
        // one smooth body in one light, the pen down its silhouette (MAT.tombRound): with a face and a joint at every side they read as brick posts
        const round = (p) => { const x = p[0] - c0[0], z = p[2] - c0[1], l = Math.hypot(x, z) || 1; return [x / l, 0, z / l]; }, m = (TAU * r) / k;
        for (let j = 0; j < k; j++) { const q = (j + 1) % k, w = wallFrame(P2(...lo[j]), P2(...lo[q]), c0); S.quad(P(lo[j][0], lo[j][1], foot(o.y0)), P(lo[q][0], lo[q][1], foot(o.y0)), P(hi[q][0], hi[q][1], o.y1), P(hi[j][0], hi[j][1], o.y1), w.out, o.c, 0, MAT.tombRound, [[j * m, 0], [(j + 1) * m, 0], [(j + 1) * m, 1], [j * m, 1]], round); }
        for (const j of detail ? [] : [0, k >> 1]) S.ink(P(lo[j][0], lo[j][1], o.y0), P(hi[j][0], hi[j][1], o.y1), 'fine');
      }
      // a wider head on each: a bare shaft read as a post (no foot: on a sloping street it lies under the paving)
      if (detail && o.order !== false && r > 0.3) for (let i = 0; i < n; i++) {
        const t = n > 1 ? i / (n - 1) : 0, a = o.a0 + (o.a1 - o.a0) * t, b = o.b0 + (o.b1 - o.b0) * t, turn = (Math.atan2(o.b1 - o.b0, o.a1 - o.a0) * 180) / Math.PI;
        make.box({ a, b, la: r * 3, lb: r * 3, turn, y0: o.y1 - r * 0.8, y1: o.y1, c: o.c, marks: false, noCorner: true, pen: 'hair' });
      }
      if (o.beam) { const L = Math.hypot(o.a1 - o.a0, o.b1 - o.b0) || 1, ux = (o.a1 - o.a0) / L, uz = (o.b1 - o.b0) / L, g = r * 1.3; block([[o.a0 - ux * g - uz * g, o.b0 - uz * g + ux * g], [o.a1 + ux * g - uz * g, o.b1 + uz * g + ux * g], [o.a1 + ux * g + uz * g, o.b1 + uz * g - ux * g], [o.a0 - ux * g + uz * g, o.b0 - uz * g - ux * g]], o.y1, o.y1 + o.beam, o.c, { noCorner: true }); }
    },
    wall(o) {
      const pts = o.pts, n = pts.length, h = o.h, hw = o.w / 2, m = o.closed ? n : n - 1;
      const T = o.tower;
      let run = T && !T.joints ? (T.every ?? 50) / 2 : 0;   // joints: a tower at every bend of the wall, so that it hides the bend
      // mitred corners, so the walk along the top has no gaps
      const nrm = (i) => { const p = pts[i], q = pts[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; };
      const side = pts.map((p, i) => {
        const na = i > 0 || o.closed ? nrm((i + n - 1) % n) : nrm(i), nb = i < n - 1 || o.closed ? nrm(i) : na;
        const mx = na[0] + nb[0], mz = na[1] + nb[1], ml = Math.hypot(mx, mz) || 1, k = Math.min(2, 1 / Math.max(0.35, (mx * nb[0] + mz * nb[1]) / ml));
        return [(mx / ml) * k, (mz / ml) * k];
      });
      for (let i = 0; i < m; i++) {
        const j = (i + 1) % n, p = pts[i], q = pts[j];
        const ring = [[p[0] + side[i][0] * hw, p[1] + side[i][1] * hw], [q[0] + side[j][0] * hw, q[1] + side[j][1] * hw], [q[0] - side[j][0] * hw, q[1] - side[j][1] * hw], [p[0] - side[i][0] * hw, p[1] - side[i][1] * hw]];
        const c0 = P2((p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
        for (const [x, y] of [[0, 1], [2, 3]]) {
          const w = wallFrame(P2(...ring[x]), P2(...ring[y]), c0);
          S.quad(w.at(0, S.y0), w.at(w.len, S.y0), w.at(w.len, groundY + h), w.at(0, groundY + h), w.out, o.c, 0, stuff(o.c));
          // in pieces: a line with one end far behind the eye was not drawn at all (Babylon's street walls, 180 m; Mac, check 70)
          for (let k = Math.ceil(w.len / 30), e = 0; e < k; e++) S.ink(w.at((w.len * e) / k, groundY + h), w.at((w.len * (e + 1)) / k, groundY + h), 'side', (e ? 1 : 0) + (e < k - 1 ? 2 : 0));
          if (o.bands) for (let y2 = o.bands.step; y2 < h - 0.4; y2 += o.bands.step) S.quad(w.at(0, groundY + y2, 0.03), w.at(w.len, groundY + y2, 0.03), w.at(w.len, groundY + y2 + o.bands.h, 0.03), w.at(0, groundY + y2 + o.bands.h, 0.03), w.out, o.bands.c, 0);
          if (o.merlon && (!o.merlonSide || o.merlonSide === (x === 0 ? 1 : -1))) merlons(w, groundY + h, o.merlon === true ? 'big' : o.merlon, dim(o.c, 1.02), 0.7);   // merlonSide: on the outside alone, along the walk
        }
        S.fan(ring.map((r) => P(r[0], r[1], h)), UP, dim(o.c, o.merlon ? 0.88 : 1.04), 0, MAT.stone);
        if (T) {
          const L = Math.hypot(q[0] - p[0], q[1] - p[1]), nn = nrm(i), sg = T.side ?? 1;
          if (T.joints) run = 0;
          for (; run < L; run += T.joints ? L + 1 : T.every ?? 50) {
            const t = run / L, a = p[0] + (q[0] - p[0]) * t + nn[0] * sg * hw * 0.8, b = p[1] + (q[1] - p[1]) * t + nn[1] * sg * hw * 0.8;
            // no two towers of a wall alike: each a little wider, higher and of its own firing (Baghdad's equal towers gave the row away; Astra, Mac check 69)
            const g = P2(a, b), u = (k) => hash01(g[0], g[1], k) - 0.5, size = T.size * (1 + 0.2 * u(71)), top = Math.max(h + 1, T.h + (T.cone ? 0 : (T.h - h) * 1.3 * u(73))), tc = dim(o.c, 1 + 0.13 * u(79));
            if (T.round) make.cyl({ a, b, r: size / 2, n: T.n ?? 8, y0: 0, y1: top, c: tc, along: Math.atan2(q[1] - p[1], q[0] - p[0]), merlon: o.merlon ? (o.merlon === true ? 'square' : o.merlon) : null });
            else make.box({ a, b, la: size, lb: size, turn: (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI, y0: 0, y1: top, c: tc, merlon: o.merlon ? (o.merlon === true ? 'square' : o.merlon) : null, bands: o.bands, win: T.win });
            if (T.shed && u(103) + 0.5 < T.shed) {   // a mat on posts, for the watch: on some of them, never in the same spot
              const s1 = size * 0.12, x = a + size * 0.2 * u(107) * 2, y = b + size * 0.2 * u(109) * 2, turn = 180 * u(113);
              for (const [p1, p2] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const t2 = (turn * Math.PI) / 180, ex = p1 * s1 * 0.85, ey = p2 * s1 * 0.65; make.box({ a: x + ex * Math.cos(t2) - ey * Math.sin(t2), b: y + ex * Math.sin(t2) + ey * Math.cos(t2), la: 0.18, lb: 0.18, y0: top, y1: top + 2.3, c: '#b08a62', marks: false, noCorner: true, pen: 'hair' }); }
              make.box({ a: x, b: y, la: s1 * 2, lb: s1 * 1.6, turn, y0: top + 2.3, y1: top + 2.42, c: u(127) > 0 ? '#efdcae' : '#dcb98c', marks: false, noCorner: true, pen: 'hair' });
            }
            if (T.cone) make.cone({ a, b, r: T.size / 2 + 0.6, y0: T.h, h: T.cone, n: 8, c: T.cc ?? '#7f8791' });
          }
          if (!T.joints) run -= L;
        }
      }
    },
    pishtaq(o) {
      const { a, b, la, lb, y0, y1, w: W, h: H, d } = o, r = W / 2, c = o.c, rise = Math.min(r * 1.73, H * 0.62), hs = H - rise, m = detail ? 8 : 4, front = a - la / 2;
      const deepC = o.oc ?? '#2c5fa8', cream = '#f6ead0';
      const jamb = (lb - W) / 2, body = o.bc ?? '#f0d6a8';
      for (const e of [-1, 1]) make.box({ a, b: b + e * (W / 2 + jamb / 2), la, lb: jamb, y0, y1, c: body, marks: false, open: true, noCorner: true });
      make.box({ a: front + d + (la - d) / 2 + 0.05, b, la: la - d - 0.1, lb: W, y0, y1, c: body, marks: false, open: true, noCorner: true });
      S.fan(rect(a, b, la, lb).map((p) => P(p[0], p[1], y1)), UP, dim(body, 1.03), 0, MAT.stone);
      S.loop(rect(a, b, la, lb).map((p) => P(p[0], p[1], y1)), 'side');
      const out = [-fa[0], 0, -fa[1]], F = (u, y, l = 0.08) => P(front - l, b + u, y);   // u: metres right of its middle, as one looks at it from +a: the drawing is the same both ways
      const face = (u0, u1, v0, v1, col, kind, uv, l) => S.quad(F(u0, v0, l), F(u1, v0, l), F(u1, v1, l), F(u0, v1, l), out, col, 0, MAT.tile, uv ?? tileUv(kind, u0 + 40, u1 + 40, v0, v1));
      // the pointed line of the opening, left foot to right foot: [u, y]
      const line = [];
      for (let i = 0; i <= m; i++) { const t = (i / m) * (Math.PI / 3); line.push([r - 2 * r * Math.cos(t), hs + (Math.sin(t) / Math.sin(Math.PI / 3)) * rise]); }
      for (let i = m - 1; i >= 0; i--) line.push([-line[i][0], line[i][1]]);
      const bw = Math.max(1.6, Math.min(3, lb * 0.075)), edge = lb / 2, in0 = edge - bw, thin = 0.5, in1 = in0 - thin, top = y1 - bw - 0.6, w0 = foot(y0);
      // the field between the frame and the opening
      face(-in1, -r, w0, hs, c, 0); face(r, in1, w0, hs, c, 0);
      for (let i = 0; i + 1 < line.length; i++) { const [u0, v0] = line[i], [u1, v1] = line[i + 1]; S.quad(F(u0, v0), F(u1, v1), F(u1, top), F(u0, top), out, c, 0, MAT.tile, [[u0 + 40, v0], [u1 + 40, v1], [u1 + 40, top], [u0 + 40, top]]); }
      for (const e of [-1, 1]) if (in1 > r) face(Math.min(e * r, e * in1), Math.max(e * r, e * in1), hs, top, c, 0);
      // a pale fillet, the band of writing round it, a pale edge
      for (const e of [-1, 1]) {
        const [p, q] = e < 0 ? [-in0, -in1] : [in1, in0]; face(p, q, w0, top + thin, cream, 0, null, 0.1);
        const [s, t] = e < 0 ? [-edge, -in0] : [in0, edge], n = (y1 - w0) / bw;
        S.quad(F(s, w0), F(t, w0), F(t, y1), F(s, y1), out, deepC, 0, MAT.tile, [[96, 0], [96, 1], [96 + n, 1], [96 + n, 0]]);
        for (const u of [e * in0, e * in1, e * edge]) S.ink(F(u, y0, 0.12), F(u, u === e * edge ? y1 : top, 0.12), u === e * edge ? 'corner' : 'fine');
      }
      face(-in0, in0, top, top + thin, cream, 0, null, 0.1);
      face(-in0, in0, y1 - bw - 0.1, y1, deepC, 1, tileUv(1, 0, (2 * in0) / bw, 0, 1));
      S.ink(F(-in0, y1 - bw - 0.1, 0.12), F(in0, y1 - bw - 0.1, 0.12), 'fine'); S.ink(F(-in1, top, 0.12), F(in1, top, 0.12), 'fine');
      // round the opening a rope of turquoise, its two edges in pen
      const rw = Math.max(0.35, W * 0.045), rope = [[-r, w0], ...line, [r, w0]], outer = rope.map(([u, v], i) => { const t = i / (rope.length - 1), k = Math.abs(u) / r; return [u * (1 + rw / r), v + (i === 0 || i === rope.length - 1 ? 0 : rw * (1.25 - k * 0.9)) + 0 * t]; });
      for (let i = 0; i + 1 < rope.length; i++) { S.quad(F(...rope[i], 0.16), F(...rope[i + 1], 0.16), F(...outer[i + 1], 0.16), F(...outer[i], 0.16), out, o.rope ?? '#7ec8d2', 0, MAT.stone); S.ink(F(...rope[i], 0.2), F(...rope[i + 1], 0.2), 'side'); S.ink(F(...outer[i], 0.2), F(...outer[i + 1], 0.2), 'fine'); }
      // the recess: half an oval on the ground, closed by the vault. Q: height, and how far round from the left jamb (0..1)
      const k = detail ? 8 : 4, half = (y) => { if (y <= hs) return r; const s = Math.min(1, (y - hs) / rise) * Math.sin(Math.PI / 3); return Math.max(0, r * (2 * Math.sqrt(Math.max(0, 1 - s * s)) - 1)); };
      const Q = (y, t) => { const R = half(y), g = t * Math.PI; return P(front + 0.02 + d * (R / r) * Math.sin(g), b - R * Math.cos(g), y); };
      const hint = (t) => { const g = t * Math.PI, x = -Math.sin(g), z = Math.cos(g); return [fa[0] * x + fb[0] * z, 0, fa[1] * x + fb[1] * z]; };
      const tiers = [w0, hs * 0.52, hs * 0.60, hs], vault = detail ? 6 : 3;
      for (let i = 1; i <= vault; i++) tiers.push(hs + rise * Math.sin((i / vault) * Math.PI / 2) * 0.999);
      for (let i = 0; i + 1 < tiers.length; i++) {
        const v0 = tiers[i], v1 = tiers[i + 1], up = i >= 3, wide = Math.PI * r * 0.8 / k;
        for (let j = 0; j < k; j++) {
          const t0 = j / k, t1 = (j + 1) / k, col = up ? ((i + j) % 2 ? o.vc ?? '#5f9ed0' : deepC) : i === 1 ? deepC : c, sh = up ? 0.35 + 0.35 * ((i - 3) / vault) : 0.42;
          S.quad(Q(v0, t0), Q(v0, t1), Q(v1, t1), Q(v1, t0), hint((t0 + t1) / 2), col, sh, MAT.tile, i === 1 ? tileUv(1, (j * wide) / (v1 - v0), ((j + 1) * wide) / (v1 - v0), 0, 1) : tileUv(0, j * wide, (j + 1) * wide, v0, v1));
          if (up) {   // each tier a row of little pointed arches
            const mid = (y, t) => Q(y, t), pk = v0 + (v1 - v0) * 0.85;
            S.ink(mid(v0, t0), mid(pk, (t0 + t1) / 2), 'fine'); S.ink(mid(pk, (t0 + t1) / 2), mid(v0, t1), 'fine');
          } else if (j) S.ink(Q(v0, t0), Q(v1, t0), 'fine');
          S.ink(Q(v0, t0), Q(v0, t1), i === 3 ? 'side' : 'fine');
        }
      }
      if (y0 < 0.01) S.quad(F(-r, 0.4, 0), F(r, 0.4, 0), P(front + d, b + r, 0.4), P(front + d, b - r, 0.4), UP, cream, 0.4, MAT.stone);   // its floor, or the yards' grass grew in it
      // the door at the back
      const dw = Math.min(3.2, r * 0.5), dh = Math.min(hs * 0.46, dw * 1.9), D = (u, y, l) => P(front + d * 0.985 - l, b + u, y), dl = [];
      for (const [u, v] of line) dl.push([(u / r) * dw * 0.62, v <= hs ? dh * 0.6 : dh * 0.6 + ((v - hs) / rise) * dh * 0.4]);
      const dr = [[-dw * 0.62, y0], ...dl, [dw * 0.62, y0]];
      S.fan([[0, y0], ...dr.map(([u, v]) => [u * 1.35, v * 1.12])].map(([u, v]) => D(u, v, 0.25)), out, cream, 0.3, MAT.stone);
      S.fan([[0, y0], ...dr].map(([u, v]) => D(u, v, 0.4)), out, '#6b4a34', 0.4, MAT.opening);
      S.loop(dr.map(([u, v]) => D(u, v, 0.45)), 'fine', false);
    },
    arch(o) {
      const L = Math.hypot(o.a1 - o.a0, o.b1 - o.b0), ux = (o.a1 - o.a0) / L, uz = (o.b1 - o.b0) / L, h = (o.d ?? 2) / 2, r = o.w / 2, m = 10, w0 = foot(0);
      const Q = (s, v, y) => P(o.a0 + ux * s - uz * v, o.b0 + uz * s + ux * v, y), dir = (s, v) => { const p = P2(ux * s - uz * v, uz * s + ux * v), q = P2(0, 0); return [p[0] - q[0], 0, p[1] - q[1]]; };
      // the opening's line, from one jamb over the crown to the other: [along the wall, height]
      const line = Array.from({ length: m + 1 }, (_, i) => {
        const t = i / m, x = -Math.cos(t * Math.PI);
        return [L / 2 + r * x, o.hs + (o.shape === 'pointed' ? r * 1.2 * Math.sqrt(Math.max(0, 1 - Math.abs(x) ** 1.5)) : r * Math.sin(t * Math.PI))];
      });
      for (const v of [-1, 1]) {
        const out = dir(0, v), face = (s0, s1, ya, yb, yc) => S.quad(Q(s0, v * h, ya), Q(s1, v * h, yb), Q(s1, v * h, yc ?? o.y1), Q(s0, v * h, yc ?? o.y1), out, o.c, 0, stuff(o.c));
        face(0, L / 2 - r, w0, w0); face(L / 2 + r, L, w0, w0);
        for (let i = 0; i < m; i++) face(line[i][0], line[i + 1][0], line[i][1], line[i + 1][1]);
        for (let i = 0; i < m; i++) S.ink(Q(line[i][0], v * h, line[i][1]), Q(line[i + 1][0], v * h, line[i + 1][1]), 'frame');
        for (const e of [-1, 1]) S.ink(Q(L / 2 + e * r, v * h, 0), Q(L / 2 + e * r, v * h, o.hs), 'frame');
        S.ink(Q(0, v * h, o.y1), Q(L, v * h, o.y1), 'side');
        for (const s of [0, L]) S.ink(Q(s, v * h, 0), Q(s, v * h, o.y1), 'corner');
      }
      for (const [s, e] of [[0, -1], [L, 1]]) S.quad(Q(s, -h, w0), Q(s, h, w0), Q(s, h, o.y1), Q(s, -h, o.y1), dir(e, 0), o.c, 0.15, MAT.stone);
      for (const e of [-1, 1]) S.quad(Q(L / 2 + e * r, -h, w0), Q(L / 2 + e * r, h, w0), Q(L / 2 + e * r, h, o.hs), Q(L / 2 + e * r, -h, o.hs), dir(-e, 0), o.oc ?? o.c, 0.45, MAT.stone);
      for (let i = 0; i < m; i++) S.quad(Q(line[i][0], -h, line[i][1]), Q(line[i][0], h, line[i][1]), Q(line[i + 1][0], h, line[i + 1][1]), Q(line[i + 1][0], -h, line[i + 1][1]), [0, -1, 0], o.oc ?? o.c, 0.7, MAT.stone);
      S.quad(Q(0, -h, o.y1), Q(L, -h, o.y1), Q(L, h, o.y1), Q(0, h, o.y1), UP, dim(o.c, 1.03), 0, MAT.stone);
    },
    bridge(o) {
      const L = Math.hypot(o.a1 - o.a0, o.b1 - o.b0), ux = (o.a1 - o.a0) / L, uz = (o.b1 - o.b0) / L, hw = o.w / 2;
      const Q = (s, v, y) => P(o.a0 + ux * s - uz * v, o.b0 + uz * s + ux * v, y);
      const low = o.low ?? 0.3, deck = (s) => low + (o.y - low) * (o.flat ? Math.min(1, Math.min(s, L - s) / (L * 0.12)) : Math.sin((Math.PI * Math.min(Math.max(s / L, 0), 1))) ** (o.hump ?? 0.6));
      const bed = -(o.foot ?? 4), k = o.spans, span = L / k, pier = o.pier ?? span * 0.2, N = detail ? 10 : 6;
      const sides = [[1, [-uz * 1, ux * 1]], [-1, [uz, -ux]]];
      const dirOut = (v) => [fa[0] * v[0] + fb[0] * v[1], 0, fa[1] * v[0] + fb[1] * v[1]];
      const thick = o.thick ?? 1, par = o.parapet ?? 0.9, wooden = !!o.piles && woody(o.c);
      const gap = o.leaves ? (k - 1) / 2 : -1;   // the span that opens (spans odd)
      for (let i = 0; i < k; i++) {
        if (i === gap) continue;
        const s0 = i * span + pier / 2, s1 = (i + 1) * span - pier / 2;
        const spring = o.spring ?? -1;
        const under = (t) => { const s = s0 + (s1 - s0) * t, top = deck((s0 + s1) / 2) - thick; const ar = o.shape === 'beam' ? top : o.shape === 'pointed' ? spring + (top - spring) * (1 - Math.abs(2 * t - 1) ** 1.6) : spring + (top - spring) * Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)); return Math.min(ar, deck(s) - thick * 0.6); };
        for (const [sg, v] of sides) {
          const out = dirOut(v);
          for (let q = 0; q < N; q++) {
            const t0 = q / N, t1 = (q + 1) / N, a = s0 + (s1 - s0) * t0, b = s0 + (s1 - s0) * t1;
            S.quad(Q(a, sg * hw, under(t0)), Q(b, sg * hw, under(t1)), Q(b, sg * hw, deck(b) + (wooden ? 0.12 : par)), Q(a, sg * hw, deck(a) + (wooden ? 0.12 : par)), out, o.c, 0, stuff(o.c), wooden ? [[a, 0], [b, 0], [b, 0.5], [a, 0.5]] : null);
            S.ink(Q(a, sg * hw, under(t0)), Q(b, sg * hw, under(t1)), 'corner');
            S.ink(Q(a, sg * hw, deck(a) + par), Q(b, sg * hw, deck(b) + par), 'side');
            if (wooden) { S.quad(Q(a, sg * hw, deck(a) + 0.1), Q(b, sg * hw, deck(b) + 0.1), Q(b, sg * hw, deck(b) + par + 0.1), Q(a, sg * hw, deck(a) + par + 0.1), out, dim(o.c, 0.9), 0, MAT.rail, [[a, 0], [b, 0], [b, 1], [a, 1]]); continue; }
            S.quad(Q(a, sg * (hw - 0.4), deck(a)), Q(b, sg * (hw - 0.4), deck(b)), Q(b, sg * (hw - 0.4), deck(b) + par), Q(a, sg * (hw - 0.4), deck(a) + par), out.map((x) => -x), o.c, 0.4, MAT.stone);
            S.quad(Q(a, sg * (hw - 0.4), deck(a) + par), Q(b, sg * (hw - 0.4), deck(b) + par), Q(b, sg * hw, deck(b) + par), Q(a, sg * hw, deck(a) + par), UP, dim(o.c, 1.03), 0);
          }
        }
        for (let q = 0; q < N; q++) { const t0 = q / N, t1 = (q + 1) / N, a = s0 + (s1 - s0) * t0, b = s0 + (s1 - s0) * t1; S.quad(Q(a, -hw, under(t0)), Q(b, -hw, under(t1)), Q(b, hw, under(t1)), Q(a, hw, under(t0)), DOWN, dim(o.c, 0.75), 0.9, MAT.stone); }
      }
      for (let i = 0; i <= k; i++) {
        const c = i * span, a = Math.max(0, c - pier / 2), b = Math.min(L, c + pier / 2);
        for (const [sg, v] of sides) {
          S.quad(Q(a, sg * hw, o.piles ? deck(a) - thick : bed), Q(b, sg * hw, o.piles ? deck(b) - thick : bed), Q(b, sg * hw, deck(b) + (wooden ? 0.12 : par)), Q(a, sg * hw, deck(a) + (wooden ? 0.12 : par)), dirOut(v), o.c, 0, stuff(o.c));
          S.ink(Q(a, sg * hw, deck(a) + par), Q(b, sg * hw, deck(b) + par), 'side');
          if (o.cut && i > 0 && i < k) {   // a cutwater: a wedge up to the springing
            const tip = hw + pier * 0.55, y = o.cuty ?? 1.2;
            for (const [p, e] of [[a, -1], [b, 1]]) { S.quad(Q(p, sg * hw, bed), Q(c, sg * tip, bed), Q(c, sg * tip, y), Q(p, sg * hw, y), [dirOut(v)[0] + e * (fa[0] * ux + fb[0] * uz), 0, dirOut(v)[2] + e * (fa[1] * ux + fb[1] * uz)], dim(o.c, 0.97), 0, MAT.stone); }
            S.tri(Q(a, sg * hw, y), Q(b, sg * hw, y), Q(c, sg * tip, y), UP, o.c); S.ink(Q(a, sg * hw, y), Q(c, sg * tip, y), 'fine'); S.ink(Q(b, sg * hw, y), Q(c, sg * tip, y), 'fine'); S.ink(Q(c, sg * tip, bed), Q(c, sg * tip, y), 'fine');
          }
        }
        if (o.piles) {   // a timber bridge: a row of driven posts under a crossbeam, not a wall
          const turn = (Math.atan2(uz, ux) * 180) / Math.PI, top = deck(c) - thick * 0.6, mid = (v) => ({ a: o.a0 + ux * c - uz * v, b: o.b0 + uz * c + ux * v, turn, c: o.pc ?? dim(o.c, 0.82) });
          for (let q = 0; q < o.piles; q++) make.box({ ...mid(-hw + 0.7 + ((o.w - 1.4) * q) / (o.piles - 1)), la: 0.55, lb: 0.55, y0: 0, y1: top });
          make.box({ ...mid(0), la: 0.7, lb: o.w, y0: top - 0.55, y1: top });
          // the braces of the outer posts, down and along to either side, as a pile bridge is stiffened
          if (top > 3) for (const [sg, v] of sides) for (const e of [-1, 1]) {
            const s2 = c + e * Math.min(span * 0.42, top * 0.6), z = sg * (hw - 0.4), t = 0.34;
            if (s2 < 0.5 || s2 > L - 0.5 || Math.abs(s2 - L / 2) < span / 2 - 0.2) continue;
            const q = [Q(c, z, top * 0.36), Q(c, z, top * 0.36 + t), Q(s2, z, deck(s2) - thick * 0.6), Q(s2, z, deck(s2) - thick * 0.6 - t)];
            S.quad(...q, dirOut(v), dim(o.pc ?? o.c, 0.86), 0, MAT.timber); S.ink(q[0], q[3], 'fine'); S.ink(q[1], q[2], 'fine');
          }
          continue;
        }
        for (const [s, e] of [[a, -1], [b, 1]]) if (s > 0.01 && s < L - 0.01) S.quad(Q(s, -hw, bed), Q(s, hw, bed), Q(s, hw, deck(s)), Q(s, -hw, deck(s)), [e * (fa[0] * ux + fb[0] * uz), 0, e * (fa[1] * ux + fb[1] * uz)], dim(o.c, 0.85), 0.7, MAT.stone);
      }
      const M = Math.max(8, k * 4);
      if (o.worn && !wooden) {   // a road trodden down the middle, its edges wandering; the slabs show in patches along the sides
        const e = (q, sg) => { const g = P2(q, sg * 7); return sg * (hw - 0.4) * (0.42 + 0.3 * hash01(g[0], g[1], 83)); }, m = M * 2, y = (q) => (L * q) / m;
        for (let q = 0; q < m; q++) {
          const a = y(q), b = y(q + 1), v = hw - 0.4, strip = (v0, v1, w0, w1, c) => S.quad(Q(a, v0, deck(a)), Q(b, w0, deck(b)), Q(b, w1, deck(b)), Q(a, v1, deck(a)), UP, c, 0, MAT.stone);
          strip(-v, e(q, -1), -v, e(q + 1, -1), dim(o.c, 1.04)); strip(e(q, -1), e(q, 1), e(q + 1, -1), e(q + 1, 1), o.worn); strip(e(q, 1), v, e(q + 1, 1), v, dim(o.c, 1.04));
        }
        for (const sg of [-1, 1]) for (let s = 0.8, i = 0; s < L - 1; i++) {
          const r = hash01(i, sg, 89), len = 1.1 + 0.9 * hash01(i, sg, 97), q = Math.min(m - 1, Math.floor((s / L) * m)), v = sg * (hw - 0.4), w = e(q, sg);
          if (hash01(Math.floor(i / 4), sg, 101) > 0.4) { S.ink(Q(s, v, deck(s) + 0.03), Q(s + (r - 0.5) * 0.3, w, deck(s) + 0.03), 'hair'); if (r > 0.35 && s + len < L) S.ink(Q(s, (v + w) / 2, deck(s) + 0.03), Q(s + len, (v + w) / 2, deck(s + len) + 0.03), 'hair'); }
          if (r > 0.25) S.ink(Q(s, v, deck(s) + par + 0.02), Q(s, sg * hw, deck(s) + par + 0.02), 'hair');   // the coping stones of the parapet
          s += len;
        }
      } else for (let q = 0; q < M; q++) { const a = (L * q) / M, b = (L * (q + 1)) / M; if (Math.floor((a + b) / 2 / span) === gap) continue; const v = wooden ? hw : hw - 0.4; S.quad(Q(a, -v, deck(a)), Q(b, -v, deck(b)), Q(b, v, deck(b)), Q(a, v, deck(a)), UP, wooden ? '#c79c69' : o.road ?? dim(o.c, 1.04), 0, wooden ? MAT.timber : MAT.stone, wooden ? [[0, a], [0, b], [2 * v, b], [2 * v, a]] : null); }
      if (o.paved) {   // laid stone: joints across the road, staggered between its rows
        const v0 = -hw + 0.4, rows = Math.max(2, Math.round((o.w - 0.8) / o.paved)), rw = (o.w - 0.8) / rows, y = (s) => deck(s) + 0.03;
        for (let r = 0; r < rows; r++) {
          const v = v0 + r * rw, len = o.paved * 1.5;
          for (let s = (r % 2) * len * 0.5 + 0.6; s < L - 0.3; s += len) S.ink(Q(s, v, y(s)), Q(s, v + rw, y(s)), 'hair');
          if (r) for (let q = 0; q < M; q++) S.ink(Q((L * q) / M, v, y((L * q) / M)), Q((L * (q + 1)) / M, v, y((L * (q + 1)) / M)), 'hair');
        }
      }
      if (o.planks) {   // a deck of boards: their joints right across, a board here and there a little askew
        const v = hw - 0.4;
        for (let s = o.planks, i = 0; s < L - 0.2; s += o.planks, i++) { const k0 = ((i * 37) % 7) / 7 - 0.5, k1 = ((i * 53) % 9) / 9 - 0.5; S.ink(Q(s + k0 * 0.16, -v, deck(s) + 0.03), Q(s + k1 * 0.16, v, deck(s) + 0.03), 'fine'); }
      }
      if (gap >= 0) for (const e of [-1, 1]) {   // the two leaves, hinged at the opening's ends and hauled up
        const t = (o.leaves * Math.PI) / 180, l = span * 0.62, h = L / 2 + (e * span) / 2, v = hw - 1.2, y = deck(h), s2 = h - e * Math.cos(t) * l, y2 = y + Math.sin(t) * l;
        const top = [Q(h, -v, y), Q(h, v, y), Q(s2, v, y2), Q(s2, -v, y2)], n = [e * Math.sin(t), Math.cos(t)], N3 = (k2) => [k2 * n[0] * (fa[0] * ux + fb[0] * uz), k2 * n[1], k2 * n[0] * (fa[1] * ux + fb[1] * uz)];
        const uv = [[0, 0], [2 * v, 0], [2 * v, l], [0, l]]; S.quad(...top, N3(1), '#c79c69', 0, MAT.timber, uv); S.quad(...top.map((p) => [p[0], p[1] - 0.12, p[2]]), N3(-1), dim(o.c, 0.8), 0.5, MAT.timber, uv);
        S.loop(top, 'corner');
        for (let q = 1; q < 9; q++) { const f = q / 9, a = h + (s2 - h) * f, b = y + (y2 - y) * f; S.ink(Q(a, -v, b), Q(a, v, b), 'fine'); }
      }
      // houses on it: a row along each side, a gap in the middle when asked. Each its own width, height and colour; on a timber
      // bridge they are boarded booths, their fronts open under a cloth
      if (o.houses) {
        const H = o.houses, cols = H.c ?? ['#f3dfb8', '#efcfa6', '#f6ead0'], from = H.from ?? H.from_ ?? 4, turn = (Math.atan2(uz, ux) * 180) / Math.PI;
        let s0 = 11;
        const rand = () => { s0 = (s0 * 48271) % 2147483647; return s0 / 2147483647; };
        for (let i = 0; i < 5; i++) rand();
        const runs = H.gap ? [[from, (L - H.gap) / 2], [(L + H.gap) / 2, L - from]] : [[from, L - from]];
        for (const [sg, v] of sides) for (const [r0, r1] of runs) {
          const n = Math.max(1, Math.round((r1 - r0) / H.wide)), cut = Array.from({ length: n }, () => 0.72 + 0.56 * rand()), sum = cut.reduce((p, q) => p + q, 0);
          let s = r0;
          for (let i = 0; i < n; i++) {
            const wide = ((r1 - r0) * cut[i]) / sum, mid = s + wide / 2, y = deck(mid), h = H.h * (0.78 + 0.42 * rand()), deep = H.deep * (0.92 + 0.12 * rand());
            const z = sg * (hw - deep / 2 + (H.out ?? 0)), a = o.a0 + ux * mid - uz * z, b = o.b0 + uz * mid + ux * z, c = dim(wooden ? ['#d2a271', '#c08d5c', '#dcb283', '#b98459', '#cfa77e'][Math.floor(rand() * 5)] : cols[Math.floor(rand() * cols.length)], 0.93 + 0.12 * rand());
            const kind = rand() < 0.68 ? H.roof ?? 'gable' : (H.roof ?? 'gable') === 'gable' ? 'gableb' : 'gable', tall = rand();
            s += wide;
            make.box({ a, b, la: wide - 0.12, lb: deep, turn, y0: Math.max(0.05, y - 0.6), y1: y + h, c, mat: wooden ? MAT.timber : MAT.stone, roof: kind, rise: (H.rise ?? 1.6) * (0.8 + 0.4 * tall), rc: dim(H.rc ?? '#dd9068', 0.92 + 0.2 * rand()), over: 0.25, gc: c,
              win: wooden ? null : { w: 0.75, h: 1.15, step: 1.7 + 0.8 * rand(), y: H.rows ? H.rows.map((r) => y + r + 0.25 * tall) : [y + h - 2], shape: H.shape ?? 'rect', c: DARK, frame: wide > 4.4 ? '#a77c55' : null, fw: 0.12 } });
            // the front on the road: an open mouth, a counter, cloth over it; behind, over the water, a small shuttered light
            const c0 = P2(a, b), F = (q) => { const e = [o.a0 + ux * (mid - wide / 2 + 0.06), o.b0 + uz * (mid - wide / 2 + 0.06)], g = [o.a0 + ux * (mid + wide / 2 - 0.06), o.b0 + uz * (mid + wide / 2 - 0.06)], t = sg * (hw + (H.out ?? 0) - (q ? deep : 0)); return wallFrame(P2(e[0] - uz * t, e[1] + ux * t), P2(g[0] - uz * t, g[1] + ux * t), c0); };
            const w = F(1), mw = w.len * 0.72, mh = Math.min(2.1, h * 0.62), yy = groundY + y;
            S.quad(w.at((w.len - mw) / 2, yy + 0.75, 0.05), w.at((w.len + mw) / 2, yy + 0.75, 0.05), w.at((w.len + mw) / 2, yy + 0.4 + mh, 0.05), w.at((w.len - mw) / 2, yy + 0.4 + mh, 0.05), w.out, '#5e4635', 0.5, MAT.opening);
            const cl = ['#f4ead6', '#ecd9b6', '#c98a72', '#a9b7a2'][Math.floor(rand() * 4)], A = (t, u, q) => w.at(w.len / 2 + mw * 0.55 * t, yy + u, q), cu = clothUv(mw * 1.1, i + 2 * n * rand()), ch = 0.6 + mh, ed = clothUv(mw * 1.1, 1, 1, cu[0][0] / 8);
            S.quad(A(-1, ch, 0.05), A(1, ch, 0.05), A(1, ch - 0.45, 1.0), A(-1, ch - 0.45, 1.0), UP, cl, 0, MAT.cloth, cu);
            S.quad(A(-1, ch - 0.45, 1.0), A(1, ch - 0.45, 1.0), A(1, ch - 0.7, 1.0), A(-1, ch - 0.7, 1.0), w.out, cl, 0, MAT.cloth, ed);
            if (wooden) {
              const g = F(0), m = g.len * (0.35 + 0.3 * tall), ww = 0.42, y1 = yy + 0.9 + 0.4 * tall, R = (p, q, c2, m2, l) => S.quad(g.at(p, y1, l), g.at(q, y1, l), g.at(q, y1 + 1.05, l), g.at(p, y1 + 1.05, l), g.out, c2, 0, m2);
              R(m - ww, m + ww, '#5e4635', MAT.opening, 0.05);
              if (tall > 0.35) for (const e of [-1, 1]) R(m + e * ww + Math.min(0, e) * 0.45, m + e * ww + Math.max(0, e) * 0.45, '#8f6a48', MAT.timber, 0.07);
              S.loop([g.at(m - ww, y1, 0.06), g.at(m + ww, y1, 0.06), g.at(m + ww, y1 + 1.05, 0.06), g.at(m - ww, y1 + 1.05, 0.06)], 'fine');
            }
          }
        }
      }
    },
    /**
     * A row of shops under one long roof (the wooden Rialto): posts, boards up to the waist, over them the dark of the stalls
     * between the posts, some under a cloth, some with a board let down; tiled, its ridge along the row.
     */
    gallery(o) {
      const L = Math.hypot(o.a1 - o.a0, o.b1 - o.b0), ux = (o.a1 - o.a0) / L, uz = (o.b1 - o.b0) / L, h = o.d / 2, n = o.bays ?? Math.max(2, Math.round(L / 2.3)), st = L / n;
      const F = (s) => o.y0 + ((o.y1 - o.y0) * s) / L + (o.bow ?? 0) * 4 * (s / L) * (1 - s / L), T = (s) => o.yt + (((o.yt1 ?? o.yt) - o.yt) * s) / L, mid = [(o.a0 + o.a1) / 2, (o.b0 + o.b1) / 2], turn = (Math.atan2(uz, ux) * 180) / Math.PI;
      let s0 = Math.abs(o.seed ?? 7) * 7919 + 13;
      const rand = () => { s0 = (s0 * 48271) % 2147483647; return s0 / 2147483647; };
      for (let i = 0; i < 4; i++) rand();
      const at = (s, v) => P2(o.a0 + ux * s - uz * v, o.b0 + uz * s + ux * v), c0 = P2(...mid), wood = [dim(o.c, 1), dim(o.c, 0.93), dim(o.c, 1.07)], post = dim(o.c, 0.8);
      const grain = (a, b, y0, y1) => [[0, a], [0, b], [y1 - y0, b], [y1 - y0, a]];   // upright boards
      for (const e of [-1, 1]) {
        const w = wallFrame(at(0, e * h), at(L, e * h), c0), Y = (y) => groundY + y, inner = e === (o.street ?? 1);
        const q = (a, b, ya, yb, za, zb, d, c, sh, mat, uv) => S.quad(w.at(a, Y(ya), d), w.at(b, Y(yb), d), w.at(b, Y(zb), d), w.at(a, Y(za), d), w.out, c, sh, mat, uv);
        for (let i = 0; i < n; i++) {
          const a = i * st, b = a + st, waist = inner ? 0.85 : 1.15, r = rand(), r2 = rand(), shut = !inner && r < 0.2, h0 = Math.min(T(a) - 0.3, F(a) + 2.3), h1 = Math.min(T(b) - 0.3, F(b) + 2.3);
          if (shut) q(a, b, F(a) - 0.5, F(b) - 0.5, T(a), T(b), 0, wood[Math.floor(r2 * 3)], 0, MAT.timber, grain(a, b, 0, T(a) - F(a)));
          else {
            q(a, b, F(a) - 0.5, F(b) - 0.5, F(a) + waist, F(b) + waist, 0, wood[Math.floor(r2 * 3)], 0, MAT.timber, grain(a, b, 0, waist + 0.5));
            q(a, b, F(a) + waist, F(b) + waist, h0, h1, -0.25, '#7a5c46', 0.35, MAT.opening);
            q(a, b, h0, h1, T(a), T(b), 0, wood[Math.floor(r2 * 3)], 0, MAT.timber, grain(a, b, 0, T(a) - h0));
            S.quad(w.at(a, Y(F(a) + waist), -0.25), w.at(b, Y(F(b) + waist), -0.25), w.at(b, Y(F(b) + waist), 0.12), w.at(a, Y(F(a) + waist), 0.12), UP, dim(o.c, 1.12), 0, MAT.timber);
            S.ink(w.at(a, Y(F(a) + waist), 0.12), w.at(b, Y(F(b) + waist), 0.12), 'side');
            S.ink(w.at(a, Y(h0), 0), w.at(b, Y(h1), 0), 'fine');
            if (r > 0.34) {   // a cloth let down before the stall
              const d = 0.75 + 0.5 * r2, drop = 0.45 + 0.35 * r2, c = (o.cloth ?? ['#f7efdf', '#f1e4c8', '#e9d3ae', '#d8a58c'])[Math.floor(rand() * (o.cloth?.length ?? 4))], top = Math.min(h0, h1) + 0.08, uv = clothUv(st, i + n * rand());
              const A = (s, y, z) => w.at(s, Y(y), z);
              S.quad(A(a + 0.12, top, 0.05), A(b - 0.12, top, 0.05), A(b - 0.12, top - drop, d), A(a + 0.12, top - drop, d), UP, c, 0, MAT.cloth, uv);
              S.quad(A(a + 0.12, top - drop, d), A(b - 0.12, top - drop, d), A(b - 0.12, top - drop - 0.28, d), A(a + 0.12, top - drop - 0.28, d), w.out, c, 0, MAT.cloth, clothUv(st, 1, 1, uv[0][0] / 8));
              S.loop([A(a + 0.12, top - drop, d), A(b - 0.12, top - drop, d), A(b - 0.12, top - drop - 0.28, d), A(a + 0.12, top - drop - 0.28, d)], 'fine');
              for (const s of [a + 0.12, b - 0.12]) S.ink(A(s, top, 0.05), A(s, top - drop, d), 'fine');
            }
          }
          if (detail) for (let k = 1; k < 5; k++) { const s = a + (st * k) / 5; S.ink(w.at(s, Y(F(s) - 0.4), 0.02), w.at(s, Y(F(s) + (shut ? T(s) - F(s) : waist)), 0.02), 'hair'); }
        }
        for (let i = 0; i <= n; i++) {   // the posts, each with its brace under the plate
          const s = Math.min(L - 0.14, Math.max(0.14, i * st)), t = 0.14;
          q(s - t, s + t, F(s) - 0.7, F(s) - 0.7, T(s), T(s), 0.08, post, 0, MAT.timber); S.ink(w.at(s - t, Y(F(s) - 0.6), 0.09), w.at(s - t, Y(T(s)), 0.09), 'fine'); S.ink(w.at(s + t, Y(F(s) - 0.6), 0.09), w.at(s + t, Y(T(s)), 0.09), 'fine');
          if (detail) for (const g of [-1, 1]) if (s + g * 0.7 > 0 && s + g * 0.7 < L) S.ink(w.at(s, Y(T(s) - 0.95), 0.08), w.at(s + g * 0.65, Y(T(s + g * 0.65) - 0.3), 0.08), 'side');
        }
      }
      for (const [s, sg] of [[0, -1], [L, 1]]) {   // its boarded ends
        const w = wallFrame(at(s, -h), at(s, h), c0), y = F(s) - 0.5;
        S.quad(w.at(0, groundY + y), w.at(o.d, groundY + y), w.at(o.d, groundY + T(s)), w.at(0, groundY + T(s)), w.out, wood[1], 0, MAT.timber, grain(0, o.d, 0, T(s) - y));
        for (const v of [0, o.d]) S.ink(w.at(v, groundY + y), w.at(v, groundY + T(s)), 'corner');
        paintOpening(S, w, o.d / 2, groundY + F(s) + 0.05, { shape: 'rect', width: 1.1, height: 2, colour: '#5a4334', lift: 0.05, door: true, cls: 'fine' });
      }
      roofOver({ a: mid[0], b: mid[1], la: L, lb: o.d, turn, roof: o.roof ?? 'gable', rise: o.rise ?? 1.3, rc: o.rc, over: o.over ?? 0.55, gc: wood[1], mat: MAT.timber, climb: ([a, b]) => T((a - o.a0) * ux + (b - o.b0) * uz) - o.yt }, o.yt, wood[1]);
    },
    stairs(o) {
      const n = o.n ?? Math.max(4, Math.min(24, Math.round((o.y1 - o.y0) / 0.6))), st = o.la / n;
      const s = o.la > 0 ? 1 : -1;
      for (let i = 0; i < n; i++) {
        const a0 = o.a - o.la / 2 + st * i, y = o.y0 + ((o.y1 - o.y0) * (i + 1)) / n, yp = o.y0 + ((o.y1 - o.y0) * i) / n, h = o.lb / 2;
        S.quad(P(a0, o.b - h, yp), P(a0, o.b + h, yp), P(a0, o.b + h, y), P(a0, o.b - h, y), fbv(-s), dim(o.c, 0.88), 0.2);
        S.quad(P(a0, o.b - h, y), P(a0, o.b + h, y), P(a0 + st, o.b + h, y), P(a0 + st, o.b - h, y), UP, o.c, 0);
        for (const e of [-1, 1]) S.quad(P(a0, o.b + e * h, foot(o.y0)), P(a0 + st, o.b + e * h, foot(o.y0)), P(a0 + st, o.b + e * h, y), P(a0, o.b + e * h, y), [fb[0] * e, 0, fb[1] * e], dim(o.c, 0.95), 0);
        S.ink(P(a0, o.b - h, y), P(a0, o.b + h, y), 'fine');
      }
    },
    flat(o) {
      const g = planted(o.c) && Math.min(o.la, o.lb) > 8, x = 300 + o.la / 2, z = 300 + o.lb / 2;
      S.fan(rect(o.a, o.b, o.la, o.lb, o.turn).map((p) => P(p[0], p[1], o.y)), UP, o.c, 0, g ? MAT.garden : MAT.stone, g ? [[600 - x, 600 - z], [x, 600 - z], [x, z], [600 - x, z]] : null); if (o.inked !== false) S.loop(rect(o.a, o.b, o.la, o.lb, o.turn).map((p) => P(p[0], p[1], o.y)), 'fine'); },
    awning(o) {
      const R = rect(o.a, o.b, o.la, o.lb, o.turn), y = o.y, up = o.rise ?? 0.55, mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], m0 = mid(R[0], R[3]), m1 = mid(R[1], R[2]);
      const t = P(m0[0], m0[1], y + up), u = P(m1[0], m1[1], y + up);
      for (const [p, q, sg] of [[R[0], R[1], -1], [R[3], R[2], 1]]) {
        const e0 = P(p[0], p[1], y), e1 = P(q[0], q[1], y), a0 = P2(p[0], p[1]), c0 = P2(o.a, o.b), w = wallFrame(a0, P2(q[0], q[1]), c0), uv = clothUv(o.la, 1, 0, o.kind ?? 0), ed = clothUv(o.la, 1, 1, o.kind ?? 0);
        S.quad(t, u, e1, e0, UP, o.c, 0, MAT.cloth, uv);
        S.quad(e0, e1, P(q[0], q[1], y - 0.34), P(p[0], p[1], y - 0.34), w.out, o.c, 0, MAT.cloth, ed);
        S.ink(e0, t, 'fine'); S.ink(e1, u, 'fine');
        for (const [v, x] of [[p, 0.12], [q, w.len - 0.12]]) { const h = 0.045; S.quad(w.at(x - h, S.y0), w.at(x + h, S.y0), w.at(x + h, groundY + y), w.at(x - h, groundY + y), w.out, '#8a6040', 0, MAT.timber); S.ink(w.at(x, groundY), w.at(x, groundY + y), 'fine'); }
      }
      S.ink(t, u, 'side');
    },
    rope(o) { S.ink(P(o.a0, o.b0, o.y0), P(o.a1, o.b1, o.y1), o.cls ?? 'fine'); },
    // a tall pointed or round gateway recess drawn on a box's face (an iwan): the frame box carries it
    /** A gate that stands open: a vaulted way right through the block (along a), its two leaves swung inward. a b la lb y0 y1 w h [frame] [fw] [merlon] [leaf: colour] */
    gateway(o) {
      const r = rect(o.a, o.b, o.la, o.lb, o.turn), c0 = P2(o.a, o.b), t = ((o.turn ?? 0) * Math.PI) / 180, ux = Math.cos(t), uz = Math.sin(t), y0 = groundY + o.y0, top = groundY + o.y1, lo = groundY + foot(o.y0);
      const Q = (s, v, y) => P(o.a + ux * s - uz * v, o.b + uz * s + ux * v, o.y0 + y), N = (s, v, y = 0) => { const a = ux * s - uz * v, b = uz * s + ux * v; return [fa[0] * a + fb[0] * b, y, fa[1] * a + fb[1] * b]; };
      const arch = openingShape('pointed', o.w, o.h, detail ? 12 : 6), L = o.la / 2;
      for (let f = 0; f < 4; f++) {
        const w = wallFrame(P2(...r[f]), P2(...r[(f + 1) % 4]), c0), m = w.len / 2;
        if (f % 2) {
          for (const [x0, x1] of [[0, m - o.w / 2], [m + o.w / 2, w.len]]) S.quad(w.at(x0, lo), w.at(x1, lo), w.at(x1, top), w.at(x0, top), w.out, o.c, 0, stuff(o.c));
          for (let i = 0; i + 1 < arch.length; i++) { const [p, q] = [arch[i], arch[i + 1]]; if (q[0] - p[0] > 1e-3) S.quad(w.at(m + p[0], y0 + p[1]), w.at(m + q[0], y0 + q[1]), w.at(m + q[0], top), w.at(m + p[0], top), w.out, o.c, 0, stuff(o.c)); }
          if (o.frame) { const fw = o.fw ?? 0.9, k = (o.w + 2 * fw) / o.w, kh = (o.h + fw) / o.h, at = ([u, v], e) => w.at(m + u * (e ? k : 1), y0 + v * (e ? kh : 1), 0.08); for (let i = 0; i + 1 < arch.length; i++) { S.quad(at(arch[i], 0), at(arch[i + 1], 0), at(arch[i + 1], 1), at(arch[i], 1), w.out, o.frame, 0); S.ink(at(arch[i], 1), at(arch[i + 1], 1), 'fine'); } }
          S.loop(arch.map(([u, v]) => w.at(m + u, y0 + v, 0.1)), 'side', false);
        } else S.quad(w.at(0, lo), w.at(w.len, lo), w.at(w.len, top), w.at(0, top), w.out, o.c, 0, stuff(o.c));
        S.ink(w.at(0, y0), w.at(0, top), 'corner'); S.ink(w.at(0, top), w.at(w.len, top), 'side');
        if (o.merlon) merlons(w, top, o.merlon, dim(o.c, 1.02));
      }
      S.fan(r.map((p) => P(p[0], p[1], o.y1)), UP, dim(o.c, 0.88), 0, MAT.stone);
      // the way through: its walls and its vault, in the shade
      for (let i = 0; i + 1 < arch.length; i++) { const [p, q] = [arch[i], arch[i + 1]], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; S.quad(Q(-L, p[0], p[1]), Q(-L, q[0], q[1]), Q(L, q[0], q[1]), Q(L, p[0], p[1]), N(0, (q[1] - p[1]) / l, -(q[0] - p[0]) / l), dim(o.c, 0.7), 0.6, MAT.stone); }
      // iron leaves, swung inward against its sides
      const hw = o.w / 2, lh = arch[1][1], lc = o.leaf ?? '#77695f', e = (o.out ?? 1) * (L - 1.2), cs = Math.cos(1.25) * hw, sn = Math.sin(1.25) * hw * (o.out ?? 1);
      for (const sg of [-1, 1]) {
        const p = (u, y) => Q(e - sn * u, sg * (hw - 0.1 - cs * u), y), n = N(Math.cos(1.25) * (o.out ?? 1), -sg * Math.sin(1.25));
        for (const k of [1, -1]) S.quad(p(0, 0.1), p(0.96, 0.1), p(0.96, lh), p(0, lh), n.map((v) => v * k), lc, k > 0 ? 0 : 0.5, MAT.stone);
        S.loop([p(0, 0.1), p(0.96, 0.1), p(0.96, lh), p(0, lh)], 'fine');
        if (detail) for (let y = lh * 0.2; y < lh; y += lh * 0.2) S.ink(p(0, y), p(0.96, y), 'hair');
      }
    },
    iwan(o) {
      block(rect(o.a, o.b, o.la, o.lb, o.turn), o.y0, o.y1, o.c, { ...o, faces: o.face ?? [1], hole: [(o.w ?? 0) / 2 + (o.fw ?? 0.9), (o.h ?? (o.y1 - o.y0) * 0.82) + (o.fw ?? 0.9)] });   // hole: no window in the opening
      const r = rect(o.a, o.b, o.la, o.lb, o.turn), c0 = P2(o.a, o.b);
      for (const f of o.face ?? [1]) {
        const w = wallFrame(P2(...r[f]), P2(...r[(f + 1) % 4]), c0), H = o.y1 - o.y0;
        paintOpening(S, w, w.len / 2, groundY + o.y0 + 0.05, { shape: o.shape ?? 'pointed', width: o.w ?? w.len * 0.62, height: o.h ?? H * 0.82, colour: o.oc ?? DARK, frame: o.frame ?? '#7fb6c4', frameW: o.fw ?? 0.9, lift: 0.12, door: true, cls: 'side' });
        if (o.grate) {   // a grating let halfway down the gate: bars as wide as the pointed head leaves them
          const gw = o.w ?? w.len * 0.62, gh = o.h ?? H * 0.82, rise = Math.min(gw * 0.865, gh * 0.62), half = (y) => { const v = (y - (gh - rise)) / rise; return v <= 0 ? gw / 2 : gw * (Math.sqrt(Math.max(0, 1 - (v * 0.866) ** 2)) - 0.5); };
          const y0 = gh * 0.42, B = (a, b, c, d) => S.quad(w.at(w.len / 2 + a, groundY + o.y0 + b, 0.2), w.at(w.len / 2 + c, groundY + o.y0 + b, 0.2), w.at(w.len / 2 + c, groundY + o.y0 + d, 0.2), w.at(w.len / 2 + a, groundY + o.y0 + d, 0.2), w.out, o.grate, 0, MAT.timber);
          for (let u = -gw / 2 + 0.35; u < gw / 2 - 0.2; u += 0.62) { let y1 = y0; while (y1 < gh && half(y1 + 0.1) > Math.abs(u) + 0.1) y1 += 0.1; if (y1 > y0 + 0.3) B(u - 0.08, y0 - 0.35, u + 0.08, y1); }
          for (let y = y0; y < gh - 0.5; y += 0.75) { const q = half(y + 0.15); if (q > 0.3) B(-q, y, q, y + 0.14); }
        }
        if (o.door) paintOpening(S, w, w.len / 2, groundY + o.y0 + 0.05, { shape: 'pointed', width: w.len * 0.2, height: H * 0.32, colour: '#5d4b3e', lift: 0.2, door: true });
      }
    },
  };
  make.model = (o) => {
    const M = statues.models[o.m], m = detail && !o.lite ? M : M.far, k = (o.k ?? 1) / 100, t = ((o.turn ?? 0) * Math.PI) / 180, ct = Math.cos(t), st = Math.sin(t);
    const v = (i) => { const x = m.p[i * 3] * k * (o.deep ?? 1), z = m.p[i * 3 + 2] * k * (o.press ?? 1); return P(o.a + x * ct - z * st, o.b + x * st + z * ct, o.y0 + m.p[i * 3 + 1] * k); };
    for (let i = 0; i < m.f.length; i += 3) {
      const a = v(m.f[i]), b = v(m.f[i + 1]), c = v(m.f[i + 2]);
      // its own face, not a hint: the light on a bronze is the whole of its drawing (from the north-west and above, as the plan's sun)
      const n = [(b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])], l = Math.hypot(...n) || 1;
      S.tri(a, b, c, n, dim(o.c, 0.8 + 0.34 * Math.max(0, (-0.45 * n[0] + 0.77 * n[1] - 0.45 * n[2]) / l)), 0, MAT.tomb, [a, b, c].map((q) => [q[0] * 0.8 + q[2] * 0.6, q[1]]));   // cast in one piece: as MAT.stone it was laid in courses
    }
    for (let i = 0; i < m.e.length; i += 2) S.ink(v(m.e[i]), v(m.e[i + 1]), 'hair');
  };
  for (const part of mon.parts ?? []) {
    const f = make[part.t];
    if (!f) { console.warn('[city] unknown part', part.t, 'in', mon.name); continue; }
    f({ a: 0, b: 0, y0: 0, ...part, c: ink3(part.c ?? base) });
  }
  return S.finish({ type: 'monument' });
}

/** The parts a monument may be made of (for scripts/city checks). */
export const PART_KINDS = ['box', 'ramp', 'poly', 'cyl', 'dome', 'cone', 'arcade', 'cols', 'wall', 'bridge', 'gallery', 'stairs', 'flat', 'rope', 'iwan', 'gateway', 'model', 'plate', 'pane', 'turned', 'wreath', 'capital'];
