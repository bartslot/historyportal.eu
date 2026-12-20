import * as THREE from 'three';
import {
  PLASTER, PLASTER_RARE, ROOF, WINDOW, OPENING_DEEP, TIMBER, TIMBER_DARK, BRICK, TERRACE, LINEN, IMPLUVIUM,
  GARDEN_DEEP, PAVING, STONE, TREE_CROWN,
} from './palette.js';
import { MAT } from './wash-material.js';
import { slopeFrame, placeEaveUnits, placeImbrexRun, RIDGE_R, COVER_R } from './pieces/roofs.js';
import { wallBox, placeShutter, placeBalcony, SHUTTER_ANGLES } from './pieces/facades.js';
import { place } from './pieces/geometry.js';

// One generated Roman house, by type:
//   insula    3-5 floors: a row of tabernae (real recesses) on the street, a string course, small windows,
//             now and then a timber balcony (maenianum), a brick-faced ground floor, a flat terrace section,
//             and on a large lot an inner court with an arcade on one side.
//   shop      a small one- or two-floor house with one or two tabernae.
//   domus     low blank walls, one door, the roof a ring round an atrium opening and/or a peristyle garden.
//   warehouse blank walls, slit windows, a wide door, a long plain roof.
// Walls follow the lot polygon; roofs sit on its bounding rectangle in the street's frame (u along the
// street, v into the lot), low pitched with an eave overhang. Pure: same lot + seed, same house. No scene
// graph; returns plain typed arrays that street-scene.js merges into one mesh, plus classed ink edges.
//
// Every vertex carries `mat` (wash-material.js MAT) and roofs carry `ruv`, roof-local metres from the
// middle of the eave (x along it, y up the slope): the wash draws the tile courses from them.
//
// Two levels of detail, the same house either way (every choice is drawn from the seed before anything is
// emitted): detail 0 is the far house, windows and a plain balcony painted on the wall. Detail 1 is the
// near ring: windows and the balcony door are real recesses cut in the wall, and the house hands back
// `pieces`, placements of the instanced kit (pieces/*.js): eave units along every exposed eave, cover
// tiles on ridges, hips and verges, antefixes on a domus, shutters, sills and a braced timber balcony.
//
// Frame: local metres, x east, y up, z south (see modelMatrix in map/maplibre-compat.js).

export const FLOOR_H = 3.2;
export const OVERHANG = 0.45;
export const PITCH_MIN = Math.tan((15 * Math.PI) / 180);   // roof rise per metre of run
export const PITCH_MAX = Math.tan((22 * Math.PI) / 180);
export const SKIRT = 1.5;        // walls reach this far below the ground point, so a slope never shows a gap
export const RECESS = 0.5;       // depth of a taberna or door reveal
export const COURT_AREA = 350;   // an insula lot larger than this gets an inner court
export const TYPES = ['insula', 'domus', 'shop', 'warehouse'];
export const WINDOW_RECESS = 0.12;   // depth of a window reveal in the near ring
export const WINDOW_W = 0.9, WINDOW_H = 1.4;
export const WINDOW_BAY = 2.7;       // one window bay per this many metres of wall
export const WINDOW_BLANK = 0.1;     // share of window places left blank
export const SHOP_DEPTH = 1.3;       // near ring: how deep a taberna's mouth is open
export const SHUTTER_SHARE = 0.45;   // of windows
const LIFT = 0.04;               // painted quads (windows) stand this far in front of the wall
const BAND = 0.45;               // the darker wash under the eaves
const MAX_RISE = 3.0;            // a very deep roof flattens rather than towering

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
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
const UP = [0, 1, 0];

/**
 * The lot's ring (open), its street edge (the exposed edge nearest the door) and its size.
 * @returns {{poly:number[][], n:number, street:number, cx:number, cz:number, area:number, width:number, depth:number}}
 */
export function lotMetrics(lot) {
  const poly = lot.polygon.map((p) => [p[0], p[1]]);
  if (poly.length > 1 && poly[0][0] === poly[poly.length - 1][0] && poly[0][1] === poly[poly.length - 1][1]) poly.pop();
  const n = poly.length;
  const shared = new Set(lot.shared ?? []);
  const cx = poly.reduce((s, p) => s + p[0], 0) / n;
  const cz = poly.reduce((s, p) => s + p[1], 0) / n;
  const front = lot.front ?? [cx, cz];
  const distToEdge = (i) => {
    const a = poly[i], b = poly[(i + 1) % n];
    const dx = b[0] - a[0], dz = b[1] - a[1];
    const l2 = dx * dx + dz * dz || 1;
    const t = clamp(((front[0] - a[0]) * dx + (front[1] - a[1]) * dz) / l2, 0, 1);
    return Math.hypot(front[0] - (a[0] + t * dx), front[1] - (a[1] + t * dz));
  };
  let street = -1;
  for (let i = 0; i < n; i++) if (!shared.has(i) && (street < 0 || distToEdge(i) < distToEdge(street))) street = i;
  if (street < 0) street = 0;
  let area = 0;
  for (let i = 0; i < n; i++) area += poly[i][0] * poly[(i + 1) % n][1] - poly[(i + 1) % n][0] * poly[i][1];
  area = Math.abs(area) / 2;
  const a = poly[street], b = poly[(street + 1) % n];
  const width = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return { poly, n, street, cx, cz, area, width, depth: area / width };
}

/**
 * The house type of a lot that carries none: tall lots are insulae, low deep ones a domus, a few big low
 * ones a warehouse, the rest small shop-houses. Works in any unit the polygon is in only if that is metres.
 * @param {{floors?:number, shops?:boolean, seed?:number}} lot
 * @param {{area:number, width:number, depth:number}} m from lotMetrics
 */
export function inferType(lot, m) {
  const floors = Math.max(1, lot.floors | 0 || 2);
  if (floors >= 3) return 'insula';
  if (lot.shops) return 'shop';
  const pick = ((lot.seed ?? 1) >>> 3) % 10;
  if (m.area >= 150 && pick < 2) return 'warehouse';
  if (m.area >= 95 && m.depth >= 9) return 'domus';
  return 'shop';
}

/**
 * @param {{polygon:number[][], floors:number, roof:'gable'|'hip'|'lean', shops?:boolean, seed?:number, court?:'peristyle',
 *          front?:number[], shared?:number[], type?:'insula'|'domus'|'shop'|'warehouse'}} lot
 *          polygon and front in local metres [x, z]
 * @param {number} groundY y of the ground at the door, metres
 * @param {number[]|undefined} wallShade 0..1 per polygon edge: how far into painted shadow that wall lies
 * @param {() => number} [rand]
 * @param {{detail?: 0|1, eaves?: boolean}} [opts] detail 1: the near ring (see above). eaves: false leaves the
 *          eave units and antefixes out (a near house too far off for them to read)
 * @returns {{positions:Float32Array, normals:Float32Array, colors:Float32Array, heights:Float32Array,
 *            shades:Float32Array, mats:Float32Array, ruvs:Float32Array,
 *            edges:Array<[number,number,number,number,number,number,string]>, triangles:number,
 *            type:string, openings:Array<{center:number[], normal:number[], width:number, kind:string}>,
 *            features:string[], windows:number, shutters:number,
 *            pieces:{eave:number[], imbrex:number[], antefix:number[], box:number[]}}}
 *            pieces: flat instance records (pieces/geometry.js), empty at detail 0
 */
export function buildHouse(lot, groundY, wallShade, rand = seeded(lot.seed ?? 1), opts = {}) {
  const detail = opts.detail ? 1 : 0;
  const wantEaves = detail === 1 && opts.eaves !== false;
  // Shutters draw from their own stream, so adding them moved no other choice of the house.
  const randS = seeded((((lot.seed ?? 1) >>> 0) ^ 0x9e3779b9) >>> 0);
  const m = lotMetrics(lot);
  const { poly, n, street, cx, cz } = m;
  const type = TYPES.includes(lot.type) ? lot.type : inferType(lot, m);
  const shared = new Set(lot.shared ?? []);
  const floors = Math.max(1, lot.floors | 0 || 2);
  const y0 = groundY - SKIRT;
  const eaveY = groundY + floors * FLOOR_H;
  const front = lot.front ?? [cx, cz];

  // Colours. A warehouse and one insula in seven show brick; one house in eight an ochre or red finish.
  const plaster = new THREE.Color(rand() < 0.125 ? PLASTER_RARE[Math.floor(rand() * PLASTER_RARE.length)] : PLASTER[Math.floor(rand() * PLASTER.length)]);
  const roofBase = new THREE.Color(ROOF[Math.floor(rand() * ROOF.length)]).multiplyScalar(0.93 + rand() * 0.12);   // age and warmth
  const tiles = (c) => ({ eave: c.clone().multiplyScalar(1.03), ridge: c.clone().multiplyScalar(0.94) });   // an even, pale wash
  const tileA = tiles(roofBase), tileB = tiles(roofBase.clone().multiplyScalar(0.94 + rand() * 0.1));
  const pitch = PITCH_MIN + rand() * (PITCH_MAX - PITCH_MIN);
  const brick = new THREE.Color(BRICK).multiplyScalar(0.95 + rand() * 0.1);
  const brickBase = type === 'warehouse' ? rand() < 0.6 : type === 'insula' && rand() < 0.15;
  const wallCol = type === 'warehouse' && brickBase ? brick : plaster;
  const baseCol = brickBase ? brick : plaster;                 // the ground floor of the street wall
  const bandCol = wallCol.clone().multiplyScalar(0.88);        // under the eaves
  const reveal = baseCol.clone().multiplyScalar(0.88);
  const soffit = baseCol.clone().multiplyScalar(0.74);
  const course = plaster.clone().multiplyScalar(1.05);
  const dark = new THREE.Color(OPENING_DEEP);
  const window_ = new THREE.Color(WINDOW);
  const timber = new THREE.Color(TIMBER), timberDark = new THREE.Color(TIMBER_DARK);
  const stone = new THREE.Color(STONE);

  const pos = [], nor = [], col = [], hgt = [], shd = [], mts = [], ruv = [];
  const edges = [], openings = [], features = [];
  const pieces = { eave: [], imbrex: [], antefix: [], box: [], amphora: [], dolium: [], bowl: [] };
  let tris = 0, windowCount = 0, shutterCount = 0, fittings = 0, sills = 0, leafBoxes = 0;
  const randP = seeded((((lot.seed ?? 1) >>> 0) ^ 0x51f15e) >>> 0);   // shop fittings: their own stream too

  // One triangle, wound so its normal agrees with `hint`; flat normal stored per vertex.
  // colour: one THREE.Color, or three (one per corner) for a wash that runs across the face.
  // mat: what the surface is (MAT); uv: roof-local metres per corner, for roofs.
  const tri = (a, b, c, hint, colour, shade = 0, mat = MAT.plaster, uv = null) => {
    let [ca, cb, cc] = Array.isArray(colour) ? colour : [colour, colour, colour];
    let [ua, ub, uc] = uv ?? [null, null, null];
    let nrm = cross(sub(b, a), sub(c, a));
    if (dot(nrm, hint) < 0) { [b, c] = [c, b]; [cb, cc] = [cc, cb]; [ub, uc] = [uc, ub]; nrm = [-nrm[0], -nrm[1], -nrm[2]]; }
    const len = Math.hypot(...nrm);
    if (len < 1e-9) return;
    nrm = nrm.map((v) => v / len);
    for (const [p, colour, t] of [[a, ca, ua], [b, cb, ub], [c, cc, uc]]) {
      pos.push(p[0], p[1], p[2]);
      nor.push(nrm[0], nrm[1], nrm[2]);
      col.push(colour.r, colour.g, colour.b);
      hgt.push(Math.max(0, p[1] - groundY));
      shd.push(shade);
      mts.push(mat);
      ruv.push(t ? t[0] : 0, t ? t[1] : 0);
    }
    tris++;
  };
  const quad = (a, b, c, d, hint, colour, shade, mat) => { tri(a, b, c, hint, colour, shade, mat); tri(a, c, d, hint, colour, shade, mat); };
  // A roof slope: a, b on the eave, c, d on the ridge (d may be left out: a hip end). The tile field is
  // laid from the eave; the wash deepens a little towards the ridge.
  const slope = (a, b, c, d, t) => {
    const fr = slopeFrame(a, b, c);
    tri(a, b, c, UP, [t.eave, t.eave, t.ridge], 0, MAT.roof, [fr.uv(a), fr.uv(b), fr.uv(c)]);
    if (d) tri(a, c, d, UP, [t.eave, t.ridge, t.ridge], 0, MAT.roof, [fr.uv(a), fr.uv(c), fr.uv(d)]);
  };
  const ink = (a, b, cls) => { if (cls) edges.push([a[0], a[1], a[2], b[0], b[1], b[2], cls]); };
  // Near ring: the kit's roof pieces. An eave gets its units (and a domus its antefixes over the street);
  // a ridge, hip or verge its run of cover tiles.
  const antefixCol = roofBase.clone().multiplyScalar(1.06);
  const eaveUnits = (a, b, inner, cls, t = tileA) => {
    if (!wantEaves || !cls) return;
    placeEaveUnits(pieces.eave, a, b, inner, t.eave, cls === 'eave' && type === 'domus' ? pieces.antefix : null, antefixCol);
  };
  const coverCol = roofBase.clone().multiplyScalar(0.99);
  const covers = (a, b, r = COVER_R) => { if (detail) placeImbrexRun(pieces.imbrex, a, b, coverCol, r); };

  // ---- walls ------------------------------------------------------------------------------------------
  const wallOf = (i) => {
    const a = poly[i], b = poly[(i + 1) % n];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const dx = (b[0] - a[0]) / (len || 1), dz = (b[1] - a[1]) / (len || 1);
    let nx = dz, nz = -dx;
    if ((cx - (a[0] + b[0]) / 2) * nx + (cz - (a[1] + b[1]) / 2) * nz > 0) { nx = -nx; nz = -nz; }
    const out = [nx, 0, nz];
    // s metres along the edge, y up, o metres out of the wall (negative: into the house)
    return { len, out, dir: [dx, 0, dz], sh: wallShade?.[i] ?? 0, at: (s, y, o = 0) => [a[0] + dx * s + nx * o, y, a[1] + dz * s + nz * o] };
  };
  const rect = (w, s0, s1, yb, yt, colour, o = 0, shade = w.sh) =>
    quad(w.at(s0, yb, o), w.at(s1, yb, o), w.at(s1, yt, o), w.at(s0, yt, o), w.out, colour, shade);
  // A wall rectangle with rectangular holes {s0, s1, y0, y1, depth, back} cut out of it, each hole a real
  // recess: its back `depth` behind the wall, four reveals, a fine ink line round the mouth.
  const holedRect = (w, s0, s1, yb, yt, colour, holes) => {
    const ys = [...new Set([yb, yt, ...holes.flatMap((h) => [h.y0, h.y1])])].filter((y) => y >= yb && y <= yt).sort((p, q) => p - q);
    let solidFrom = null;
    for (let i = 0; i < ys.length - 1; i++) {
      const ya = ys[i], yc = ys[i + 1];
      if (yc - ya < 1e-6) continue;
      const act = holes.filter((h) => h.y0 <= ya + 1e-6 && h.y1 >= yc - 1e-6).sort((p, q) => p.s0 - q.s0);
      if (!act.length) { solidFrom ??= ya; continue; }
      if (solidFrom !== null) { rect(w, s0, s1, solidFrom, ya, colour); solidFrom = null; }
      let cur = s0;
      for (const h of act) {
        if (h.s0 > cur + 1e-4) rect(w, cur, h.s0, ya, yc, colour);
        cur = Math.max(cur, h.s1);
      }
      if (cur < s1 - 1e-4) rect(w, cur, s1, ya, yc, colour);
    }
    if (solidFrom !== null) rect(w, s0, s1, solidFrom, yt, colour);
    const side = colour.clone().multiplyScalar(0.9), under = colour.clone().multiplyScalar(0.78), sill = colour.clone().multiplyScalar(1.02);
    const along = w.dir, back = [-along[0], 0, -along[2]];
    for (const h of holes) {
      const d = -h.depth;
      rect(w, h.s0, h.s1, h.y0, h.y1, h.back, d, 1);
      quad(w.at(h.s0, h.y0), w.at(h.s0, h.y0, d), w.at(h.s0, h.y1, d), w.at(h.s0, h.y1), along, side, w.sh);
      quad(w.at(h.s1, h.y0), w.at(h.s1, h.y0, d), w.at(h.s1, h.y1, d), w.at(h.s1, h.y1), back, side, w.sh);
      quad(w.at(h.s0, h.y1), w.at(h.s1, h.y1), w.at(h.s1, h.y1, d), w.at(h.s0, h.y1, d), [0, -1, 0], under, 1);
      quad(w.at(h.s0, h.y0), w.at(h.s1, h.y0), w.at(h.s1, h.y0, d), w.at(h.s0, h.y0, d), UP, sill, w.sh);
      const c = [w.at(h.s0, h.y0, 0.02), w.at(h.s1, h.y0, 0.02), w.at(h.s1, h.y1, 0.02), w.at(h.s0, h.y1, 0.02)];
      if (!h.bare) for (let k = 0; k < 4; k++) ink(c[k], c[(k + 1) % 4], 'fine');
    }
  };

  // Rows of small windows on the upper floors; `skip` leaves one place free (for a balcony door).
  // Far: a painted quad, and a painted leaf beside it where a shutter stands open. Near: the window is
  // pushed onto `holes` (the caller cuts them out of its wall), with a stone sill and shutter leaves.
  const HALF = WINDOW_W / 2;
  const windows = (w, cap, skip, holes = [], from = 1, plainFar = false) => {
    const bays = clamp(Math.floor(w.len / WINDOW_BAY), 1, 6);
    const bayW = w.len / bays;
    let done = 0;
    for (let f = from; f < floors; f++) {
      for (let k = 0; k < bays && done < cap; k++) {
        if (skip && skip.f === f && skip.k === k) continue;
        if (rand() < WINDOW_BLANK) continue;
        const mid = clamp(bayW * (k + 0.5) + (rand() - 0.5) * 0.3, HALF + 0.6, Math.max(HALF + 0.6, w.len - HALF - 0.6));   // clear of the corners
        const yb = groundY + f * FLOOR_H + 0.95;
        // shutters: 45% of windows, a pair or a single leaf, each on one of four hinge angles
        const has = randS() < SHUTTER_SHARE, pair = randS() < 0.6, firstSide = randS() < 0.5 ? -1 : 1;
        const angles = [SHUTTER_ANGLES[Math.floor(randS() * 4)], SHUTTER_ANGLES[Math.floor(randS() * 4)]];
        const leaves = has ? (pair ? [[-1, angles[0]], [1, angles[1]]] : [[firstSide, angles[0]]]) : [];
        // not through a corner, the balcony door or another window
        const fits = mid - HALF > 0.3 && mid + HALF < w.len - 0.3 && !holes.some((h) => h.s0 < mid + HALF + 0.1 && h.s1 > mid - HALF - 0.1 && h.y0 < yb + WINDOW_H && h.y1 > yb);
        if (!fits) continue;
        done++;
        windowCount++;
        shutterCount += leaves.length;
        if (detail) {
          // a side or back wall beyond the eave ring keeps the bare recess: no sill, lattice or shutter to see from there
          const dressed = !plainFar || wantEaves;
          holes.push({ s0: mid - HALF, s1: mid + HALF, y0: yb, y1: yb + WINDOW_H, depth: WINDOW_RECESS, back: window_, bare: !dressed });
          if (!plainFar) { wallBox(pieces.box, w, mid, yb - 0.04, 0.05, WINDOW_W + 0.2, 0.08, 0.14, sillCol); sills++; }
          if (dressed && !leaves.length) {
            // an open window shows its timber lattice: a mullion and a transom, drawn in the reveal
            const d = -WINDOW_RECESS + 0.015;
            ink(w.at(mid, yb, d), w.at(mid, yb + WINDOW_H, d), 'fine');
            ink(w.at(mid - HALF, yb + WINDOW_H * 0.62, d), w.at(mid + HALF, yb + WINDOW_H * 0.62, d), 'fine');
          }
          for (const [side, angle] of dressed ? leaves : []) {
            leafBoxes++;
            for (const [p, q] of placeShutter(pieces.box, w, mid, yb, HALF, side, angle, w.sh > 0.5 ? timberDark : timber)) ink(p, q, 'fine');
          }
        } else {
          rect(w, mid - HALF, mid + HALF, yb, yb + WINDOW_H, window_, LIFT);
          for (const [side, angle] of plainFar ? [] : leaves) {      // far side walls: the window alone
            if (angle >= 90) rect(w, mid + side * (HALF + 0.04) + Math.min(0, side) * 0.32, mid + side * (HALF + 0.04) + Math.max(0, side) * 0.32, yb - 0.03, yb + WINDOW_H + 0.03, timber, LIFT);
            else rect(w, mid + Math.min(0, side) * HALF, mid + Math.max(0, side) * HALF, yb, yb + WINDOW_H, timber, LIFT * 1.5);
          }
        }
      }
    }
    return bays;
  };
  const sillCol = plaster.clone().multiplyScalar(1.03);
  const frameCol = stone.clone().multiplyScalar(1.02);
  const inside = new THREE.Color(OPENING_DEEP).multiplyScalar(1.25), floorCol = new THREE.Color(OPENING_DEEP).multiplyScalar(1.4);
  const WHITE = new THREE.Color(1, 1, 1);
  // A piece of the Roman kit standing on a point of wall space: upright, turned by the seed, scaled.
  const pot = (kind, w, sAt, y, o, k) => {
    const a = randP() * Math.PI * 2, c = Math.cos(a) * k, sn = Math.sin(a) * k;
    place(pieces[kind], w.at(sAt, y, o), [c, 0, sn], [0, k, 0], [-sn, 0, c], WHITE);
  };

  // The street wall: openings cut as real recesses, the wall built round them.
  const streetWall = (w) => {
    const tall = type === 'insula' || type === 'shop';
    const openTop = Math.min(groundY + (type === 'warehouse' ? 3.0 : tall ? 2.75 : 2.5), eaveY - BAND - 0.05);
    const ops = [];
    // Some houses have arched mouths, and every warehouse gate: the recess is square up to the springing,
    // the low arch above it is painted on the wall (three strokes of ink instead of a lintel).
    const archRise = (type === 'warehouse' || (tall && rand() < 0.22)) && openTop + 0.45 <= Math.min(groundY + FLOOR_H, eaveY - BAND) ? 0.45 : 0;
    if (tall) {
      const bays = w.len < 3.4 ? 1 : clamp(Math.floor((w.len - 0.5) / 3.5), 1, 4);
      const bayW = w.len / bays;
      const p = lot.shops ? 0.92 : type === 'shop' ? 0.6 : 0.7;
      let any = false;
      for (let k = 0; k < bays; k++) {
        const open = rand() < p || (k === bays - 1 && !any);
        const ow = clamp(Math.min(3.0, bayW - 0.8) * (0.9 + rand() * 0.1), 1.1, 3.0);
        if (!open || ow > w.len - 0.5) continue;
        any = true;
        const mid = bayW * (k + 0.5);
        ops.push({ s0: mid - ow / 2, s1: mid + ow / 2, kind: 'taberna' });
      }
    } else if (type === 'domus') {
      const dw = Math.min(1.6, w.len - 1);
      if (dw > 0.8) {
        if (lot.shops && w.len >= 9.5) ops.push({ s0: w.len * 0.2 - 1.3, s1: w.len * 0.2 + 1.3, kind: 'taberna' });
        ops.push({ s0: w.len / 2 - dw / 2, s1: w.len / 2 + dw / 2, kind: 'door' });
        if (lot.shops && w.len >= 9.5) ops.push({ s0: w.len * 0.8 - 1.3, s1: w.len * 0.8 + 1.3, kind: 'taberna' });
      }
    } else {
      const dw = Math.min(2.8, w.len - 1.2);
      const at = w.len >= 14 ? [0.28, 0.72] : [0.5];
      if (dw > 1) for (const f of at) ops.push({ s0: w.len * f - dw / 2, s1: w.len * f + dw / 2, kind: 'gate' });
    }

    // below the ground point, then the piers between the openings, then the wall above them
    rect(w, 0, w.len, y0, groundY, baseCol);
    let cursor = 0;
    for (const op of ops) {
      if (op.s0 > cursor + 0.01) rect(w, cursor, op.s0, groundY, openTop, baseCol);
      cursor = op.s1;
      // near, a taberna is open a good step deep, with its floor, a stone frame round the mouth, and its wares
      const shop = detail === 1 && op.kind === 'taberna';
      const deep = shop ? SHOP_DEPTH : RECESS;
      rect(w, op.s0, op.s1, groundY, openTop, dark, -deep, 1);                                      // the dark inside
      quad(w.at(op.s0, groundY), w.at(op.s0, groundY, -deep), w.at(op.s0, openTop, -deep), w.at(op.s0, openTop), w.at(1, 0, 0).map((v, j) => v - w.at(0, 0, 0)[j]), shop ? inside : reveal, shop ? 0.7 : w.sh);
      quad(w.at(op.s1, groundY), w.at(op.s1, groundY, -deep), w.at(op.s1, openTop, -deep), w.at(op.s1, openTop), w.at(0, 0, 0).map((v, j) => v - w.at(1, 0, 0)[j]), shop ? inside : reveal, shop ? 0.7 : w.sh);
      quad(w.at(op.s0, openTop), w.at(op.s1, openTop), w.at(op.s1, openTop, -deep), w.at(op.s0, openTop, -deep), [0, -1, 0], soffit, 1);
      if (shop) {
        quad(w.at(op.s0, groundY + 0.03), w.at(op.s1, groundY + 0.03), w.at(op.s1, groundY + 0.03, -deep), w.at(op.s0, groundY + 0.03, -deep), UP, floorCol, 0.5);
        const mid = (op.s0 + op.s1) / 2, ow = op.s1 - op.s0;
        if (!archRise) {
          // the frame: two jamb stones and a lintel, a finger proud of the wall
          for (const sj of [op.s0 - 0.11, op.s1 + 0.11]) wallBox(pieces.box, w, sj, (groundY + openTop) / 2, 0.03, 0.22, openTop - groundY, 0.1, frameCol);
          wallBox(pieces.box, w, mid, openTop + 0.13, 0.03, ow + 0.44, 0.26, 0.12, frameCol);
          fittings += 3;
          for (const sj of [op.s0 - 0.22, op.s1 + 0.22]) ink(w.at(sj, groundY, 0.09), w.at(sj, openTop + 0.26, 0.09), 'fine');
          ink(w.at(op.s0 - 0.22, openTop + 0.26, 0.1), w.at(op.s1 + 0.22, openTop + 0.26, 0.1), 'fine');
        }
        // a counter on trestles in the mouth, and the wares: bowls on it, amphorae and a storage jar beside it
        const side = randP() < 0.5 ? -1 : 1;
        const has = randP() < (lot.shops ? 0.75 : 0.5);
        const cw = Math.min(1.7, ow * 0.55), cs = mid + side * (ow / 2 - cw / 2 - 0.25), co = -0.45;
        if (has && ow >= 1.8) {
          wallBox(pieces.box, w, cs, groundY + 0.86, co, cw, 0.07, 0.62, timber);
          for (const e of [-1, 1]) wallBox(pieces.box, w, cs + e * (cw / 2 - 0.12), groundY + 0.43, co, 0.08, 0.8, 0.5, timberDark);
          fittings += 3;
          ink(w.at(cs - cw / 2, groundY + 0.9, co + 0.32), w.at(cs + cw / 2, groundY + 0.9, co + 0.32), 'fine');
          if (wantEaves) {
            const nb = 1 + Math.floor(randP() * 2);
            for (let b = 0; b < nb; b++) pot('bowl', w, cs + (b - (nb - 1) / 2) * 0.55, groundY + 0.9, co, 1.25 + randP() * 0.3);
          }
        }
        if (wantEaves) {
          const other = mid - side * (ow / 2 - 0.4);
          const n = Math.floor(randP() * 3.4);                       // 0 to 3 jars by the other jamb
          for (let j = 0; j < n; j++) {
            const big = j === 0 && randP() < 0.35;
            pot(big ? 'dolium' : 'amphora', w, other + side * j * (big ? 0.7 : 0.42), groundY + 0.03, -0.2 - 0.3 * randP(), big ? 0.85 : 1.1 + randP() * 0.15);
          }
        }
      }
      if (archRise && op.kind !== 'door') {
        const q = (op.s1 - op.s0) * 0.24;
        const arch = [w.at(op.s0, openTop, LIFT), w.at(op.s0 + q, openTop + archRise, LIFT), w.at(op.s1 - q, openTop + archRise, LIFT), w.at(op.s1, openTop, LIFT)];
        quad(arch[0], arch[3], arch[2], arch[1], w.out, dark, 1);
        for (let j = 0; j < 3; j++) ink(arch[j], arch[j + 1], 'corner');
      } else ink(w.at(op.s0, openTop, 0.02), w.at(op.s1, openTop, 0.02), 'corner');                 // the lintel
      openings.push({ center: w.at((op.s0 + op.s1) / 2, (groundY + openTop) / 2), normal: w.out, width: op.s1 - op.s0, kind: op.kind });
      // a faded linen awning over some shop mouths
      if (op.kind === 'taberna' && rand() < (lot.shops ? 0.3 : 0.12)) {
        const c = new THREE.Color(LINEN[Math.floor(rand() * LINEN.length)]);
        const ya = openTop + archRise + 0.3;
        quad(w.at(op.s0 - 0.15, ya, 0.02), w.at(op.s1 + 0.15, ya, 0.02), w.at(op.s1 + 0.15, ya - 0.55, 1.25), w.at(op.s0 - 0.15, ya - 0.55, 1.25), UP, c, 0, MAT.plaster);
        ink(w.at(op.s0 - 0.15, ya - 0.55, 1.25), w.at(op.s1 + 0.15, ya - 0.55, 1.25), 'ridge');
        if (!features.includes('awning')) features.push('awning');
      }
    }
    if (cursor < w.len - 0.01) rect(w, cursor, w.len, groundY, openTop, baseCol);
    const bandY = eaveY - BAND;
    const upperFrom = openTop;
    if (tall && floors >= 2) {
      // the ground floor ends in a thin string course; plaster above it
      const yS = groundY + FLOOR_H + 0.05;
      rect(w, 0, w.len, upperFrom, yS, baseCol);
      rect(w, 0, w.len, yS, yS + 0.2, course, 0.1);
      quad(w.at(0, yS + 0.2), w.at(w.len, yS + 0.2), w.at(w.len, yS + 0.2, 0.1), w.at(0, yS + 0.2, 0.1), UP, course, 0);
      features.push('course');
    } else {
      rect(w, 0, w.len, upperFrom, bandY, wallCol === baseCol ? baseCol : wallCol);
    }
    rect(w, 0, w.len, bandY, eaveY, bandCol);

    if (tall) {
      // the plaster above the string course is emitted last: near, its windows and balcony door are cut out of it
      const holes = [];
      const yS = groundY + FLOOR_H + 0.05;
      // a timber balcony on some insulae: slab, rail, two brackets, the door behind it
      let skip = null;
      if (type === 'insula' && w.len >= 4.5 && rand() < 0.34) {
        const bays = clamp(Math.floor(w.len / WINDOW_BAY), 1, 6);
        const k = Math.floor(rand() * bays), f = floors >= 4 && rand() < 0.4 ? 2 : 1;
        const bw = clamp(2.2 + rand() * 1.2, 2, w.len - 1), mid = clamp((w.len / bays) * (k + 0.5), bw / 2 + 0.3, w.len - bw / 2 - 0.3);
        const s0 = mid - bw / 2, s1 = mid + bw / 2, yb = groundY + f * FLOOR_H + 0.25, D = 0.95, T = 0.14, RH = 0.95;
        holes.push({ s0: mid - 0.5, s1: mid + 0.5, y0: yb + T, y1: Math.min(yb + T + 2.0, eaveY - BAND), depth: 0.25, back: dark });
        if (detail) {
          // near: the door is a recess, the balcony is built of the kit's box (deck, posts, rails, X braces, brackets)
          for (const [p, q] of placeBalcony(pieces.box, w, s0, s1, yb, D, RH, timber, timberDark)) ink(p, q, 'fine');
          ink(w.at(s0, yb + T + RH + 0.04, D), w.at(s1, yb + T + RH + 0.04, D), 'side');
          ink(w.at(s0, yb - 0.02, D + 0.02), w.at(s1, yb - 0.02, D + 0.02), 'side');
        } else {
          rect(w, mid - 0.5, mid + 0.5, yb + T, yb + T + 2.0, dark, LIFT, 1);
          quad(w.at(s0, yb + T, 0), w.at(s1, yb + T, 0), w.at(s1, yb + T, D), w.at(s0, yb + T, D), UP, timber, 0, MAT.timber);          // deck
          quad(w.at(s0, yb, 0), w.at(s1, yb, 0), w.at(s1, yb, D), w.at(s0, yb, D), [0, -1, 0], timberDark, 1, MAT.timber);
          rect(w, s0, s1, yb, yb + T + RH, timber, D);                                                                     // front rail
          for (const s of [s0, s1]) {
            const side = s === s0 ? [-1, 1] : [1, -1];
            const hint = sub(w.at(side[0], 0, 0), w.at(0, 0, 0));
            quad(w.at(s, yb, 0), w.at(s, yb, D), w.at(s, yb + T + RH, D), w.at(s, yb + T + RH, 0), hint, timberDark, w.sh, MAT.timber);  // end rail
            tri(w.at(s + side[1] * 0.25, yb, 0), w.at(s + side[1] * 0.25, yb, D * 0.9), w.at(s + side[1] * 0.25, yb - 0.75, 0), hint, timberDark, 1, MAT.timber);   // bracket
          }
          ink(w.at(s0, yb + T + RH, D), w.at(s1, yb + T + RH, D), 'corner');
          ink(w.at(s0, yb, D), w.at(s1, yb, D), 'corner');
          ink(w.at(s0, yb, D), w.at(s0, yb + T + RH, D), 'corner');
          ink(w.at(s1, yb, D), w.at(s1, yb + T + RH, D), 'corner');
        }
        skip = { f, k };
        features.push('balcony');
      }
      windows(w, 24, skip, holes);
      if (floors >= 2) holedRect(w, 0, w.len, yS, bandY, plaster, detail ? holes : []);
    } else if (type === 'domus') {
      // one or two small high windows; the wall stays blank
      if (floors >= 2) for (const f of w.len > 8 ? [0.25, 0.75] : [0.3]) rect(w, w.len * f - 0.28, w.len * f + 0.28, eaveY - 2.0, eaveY - 1.35, window_, LIFT);
    } else if (floors >= 2) {
      const k = clamp(Math.floor(w.len / 2.6), 1, 6);
      for (let j = 0; j < k; j++) rect(w, (w.len / k) * (j + 0.5) - 0.14, (w.len / k) * (j + 0.5) + 0.14, eaveY - 1.75, eaveY - 0.9, window_, LIFT);
    }
  };

  for (let i = 0; i < n; i++) {
    const w = wallOf(i);
    if (w.len < 0.05) continue;
    // Party walls are built too: a neighbour may be lower, or a yard. They carry no ink and no detail.
    if (shared.has(i)) { rect(w, 0, w.len, y0, eaveY, wallCol, 0, 0); continue; }
    if (i === street && w.len > 2.2) { streetWall(w); continue; }
    rect(w, 0, w.len, eaveY - BAND, eaveY, bandCol);
    const holes = [];
    // No blank walls towards the eye: every exposed wall of a house people live in has its windows, the
    // side and back walls from the ground floor up where the house is tall enough for a lit ground floor.
    if (type === 'insula' && w.len >= 3) windows(w, 10, null, holes, 1, true);
    else if (type === 'shop' && w.len >= 3 && floors >= 2) windows(w, 4, null, holes, 1, true);
    else if (type === 'domus' && w.len >= 5 && floors >= 2 && w.len < 40) windows(w, 2, null, holes, 1, true);
    if (detail && holes.length) { rect(w, 0, w.len, y0, groundY + FLOOR_H, wallCol); holedRect(w, 0, w.len, groundY + FLOOR_H, eaveY - BAND, wallCol, holes); }
    else rect(w, 0, w.len, y0, eaveY - BAND, wallCol);
    if (type === 'insula') { /* windows done */ }
    else if (type === 'warehouse' && w.len >= 5) {
      const k = clamp(Math.floor(w.len / 3.2), 1, 4);
      for (let j = 0; j < k; j++) rect(w, (w.len / k) * (j + 0.5) - 0.14, (w.len / k) * (j + 0.5) + 0.14, eaveY - 1.75, eaveY - 0.9, window_, LIFT);
    }
  }

  // ---- roof frame: u along the street edge, v into the lot --------------------------------------------
  const sa = poly[street], sb = poly[(street + 1) % n];
  const sl = Math.hypot(sb[0] - sa[0], sb[1] - sa[1]);
  if (sl < 0.05) return finish();
  const eu = [(sb[0] - sa[0]) / sl, (sb[1] - sa[1]) / sl];
  let ev = [-eu[1], eu[0]];
  if ((cx - sa[0]) * ev[0] + (cz - sa[1]) * ev[1] < 0) ev = [-ev[0], -ev[1]];
  let ua = Infinity, ub = -Infinity, va = Infinity, vb = -Infinity;
  for (const p of poly) {
    const u = p[0] * eu[0] + p[1] * eu[1], v = p[0] * ev[0] + p[1] * ev[1];
    ua = Math.min(ua, u); ub = Math.max(ub, u); va = Math.min(va, v); vb = Math.max(vb, v);
  }
  const P = (u, v, y) => [u * eu[0] + v * ev[0], y, u * eu[1] + v * ev[1]];
  const W = ub - ua, D = vb - va;

  // Is a side of the rectangle flush against a party wall? Then no overhang and no ink there.
  const flush = (axis, at) => {
    const along = axis === 'u' ? ev : eu, across = axis === 'u' ? eu : ev;
    for (const i of shared) {
      const a = poly[i], b = poly[(i + 1) % n];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const par = Math.abs(((b[0] - a[0]) * along[0] + (b[1] - a[1]) * along[1]) / l);
      const mid = ((a[0] + b[0]) / 2) * across[0] + ((a[1] + b[1]) / 2) * across[1];
      if (par > 0.8 && Math.abs(mid - at) < 1.2) return true;
    }
    return false;
  };
  // exposure of the four sides: false (party wall, or joined to another part), 'eave' (street) or 'side'
  const EX = { ua: flush('u', ua) ? false : 'side', ub: flush('u', ub) ? false : 'side', va: shared.has(street) ? false : 'eave', vb: flush('v', vb) ? false : 'side' };
  const ov = (e) => (e ? OVERHANG : 0);
  const hintOf = { ua: [-eu[0], 0, -eu[1]], ub: [eu[0], 0, eu[1]], va: [-ev[0], 0, -ev[1]], vb: [ev[0], 0, ev[1]] };

  // A gable or hip over rectangle R. axis: the ridge runs along 'u' or 'v'. hip: hipped at the exposed ends.
  const pitched = (R, ex, axis, y, hip) => {
    const U = axis === 'u';
    const Q = U ? P : (a, b, yy) => P(b, a, yy);
    const [a0, a1, b0, b1] = U ? [R.ua, R.ub, R.va, R.vb] : [R.va, R.vb, R.ua, R.ub];
    const [ea0, ea1, eb0, eb1] = U ? [ex.ua, ex.ub, ex.va, ex.vb] : [ex.va, ex.vb, ex.ua, ex.ub];
    const [ha0, ha1] = U ? [hintOf.ua, hintOf.ub] : [hintOf.va, hintOf.vb];
    const half = (b1 - b0) / 2, bm = (b0 + b1) / 2;
    const k = Math.min(pitch, MAX_RISE / Math.max(half, 0.1));
    const ridgeY = y + k * half;
    const h0 = hip && !!ea0, h1 = hip && !!ea1;
    let r0 = h0 ? a0 + half : a0 - ov(ea0), r1 = h1 ? a1 - half : a1 + ov(ea1);
    if (r1 - r0 < 0.3) r0 = r1 = (r0 + r1) / 2;
    const A = Q(a0 - ov(ea0), b0 - ov(eb0), y - k * ov(eb0)), B = Q(a1 + ov(ea1), b0 - ov(eb0), y - k * ov(eb0));
    const C = Q(a1 + ov(ea1), b1 + ov(eb1), y - k * ov(eb1)), Dd = Q(a0 - ov(ea0), b1 + ov(eb1), y - k * ov(eb1));
    const R0 = Q(r0, bm, ridgeY), R1 = Q(r1, bm, ridgeY);
    slope(A, B, R1, R0, tileA);
    slope(C, Dd, R0, R1, tileB);
    if (h0) slope(Dd, A, R0, null, tileB); else tri(Q(a0, b0, y), Q(a0, b1, y), Q(a0, bm, ridgeY), ha0, wallCol, 0);
    if (h1) slope(B, C, R1, null, tileA); else tri(Q(a1, b0, y), Q(a1, b1, y), Q(a1, bm, ridgeY), ha1, wallCol, 0);
    // near, the ridge line rides on top of its cover tiles
    const lift = detail ? [0, RIDGE_R * 0.8, 0] : [0, 0, 0];
    if (r1 - r0 > 0.3) { ink(R0.map((v, j) => v + lift[j]), R1.map((v, j) => v + lift[j]), 'ridge'); covers(R0, R1, RIDGE_R); }
    ink(A, B, eb0); ink(C, Dd, eb1);
    eaveUnits(A, B, R0, eb0, tileA); eaveUnits(C, Dd, R0, eb1, tileB);
    if (ea0) { if (h0) { ink(Dd, A, ea0); eaveUnits(Dd, A, R0, ea0, tileB); } else { ink(A, R0, ea0); ink(R0, Dd, ea0); } }
    if (ea1) { if (h1) { ink(B, C, ea1); eaveUnits(B, C, R1, ea1, tileA); } else { ink(B, R1, ea1); ink(R1, C, ea1); } }
    // cover tiles down the hips, or up the verges of an exposed gable
    if (h0 || ea0) { covers(A, R0); covers(Dd, R0); }
    if (h1 || ea1) { covers(B, R1); covers(C, R1); }
    return ridgeY;
  };

  // A lean-to: low at the street, high at the back.
  const lean = (R, ex, y) => {
    const d = R.vb - R.va;
    const k = Math.min(pitch * 0.85, 2.4 / Math.max(d, 0.1));
    const yv = (v) => y + k * (v - R.va);
    const A = P(R.ua - ov(ex.ua), R.va - ov(ex.va), yv(R.va - ov(ex.va))), B = P(R.ub + ov(ex.ub), R.va - ov(ex.va), yv(R.va - ov(ex.va)));
    const C = P(R.ub + ov(ex.ub), R.vb + ov(ex.vb), yv(R.vb + ov(ex.vb))), Dd = P(R.ua - ov(ex.ua), R.vb + ov(ex.vb), yv(R.vb + ov(ex.vb)));
    slope(A, B, C, Dd, tileA);
    const high = yv(R.vb);
    tri(P(R.ua, R.va, y), P(R.ua, R.vb, y), P(R.ua, R.vb, high), hintOf.ua, wallCol, 0);
    tri(P(R.ub, R.va, y), P(R.ub, R.vb, y), P(R.ub, R.vb, high), hintOf.ub, wallCol, 0);
    quad(P(R.ua, R.vb, y), P(R.ub, R.vb, y), P(R.ub, R.vb, high), P(R.ua, R.vb, high), hintOf.vb, wallCol, 0);
    ink(A, B, ex.va); ink(C, Dd, ex.vb || 'ridge'); ink(A, Dd, ex.ua); ink(B, C, ex.ub);
    eaveUnits(A, B, C, ex.va);
    covers(Dd, C, RIDGE_R);
    if (ex.ua) covers(A, Dd);
    if (ex.ub) covers(B, C);
  };

  const column = (u, v, yb, yt, s, colour) => {
    const h = s / 2;
    const c = [[-h, -h], [h, -h], [h, h], [-h, h]];
    for (let i = 0; i < 4; i++) {
      const [p, q] = [c[i], c[(i + 1) % 4]];
      const out = sub(P(u + (p[0] + q[0]) / 2, v + (p[1] + q[1]) / 2, 0), P(u, v, 0));
      quad(P(u + p[0], v + p[1], yb), P(u + q[0], v + q[1], yb), P(u + q[0], v + q[1], yt), P(u + p[0], v + p[1], yt), out, colour, 0.25);
      if (detail) ink(P(u + p[0] * 1.04, v + p[1] * 1.04, yb), P(u + p[0] * 1.04, v + p[1] * 1.04, yt), 'fine');   // near: each column drawn with the pen
    }
  };
  // A garden bush or small tree: a pointed crown on a skirt, eight triangles, tall enough to show over the roof ring.
  const shrub = (u, v, r, h, colour) => {
    const top = P(u, v, groundY + h), foot = P(u, v, groundY);
    const belt = [[-r, 0], [0, -r], [r, 0], [0, r]].map(([du, dv]) => P(u + du, v + dv, groundY + h * 0.38));
    const low = colour.clone().multiplyScalar(0.84);
    for (let i = 0; i < 4; i++) {
      const out = sub(belt[i], foot).map((x, j) => x + sub(belt[(i + 1) % 4], foot)[j]);
      tri(belt[i], belt[(i + 1) % 4], top, [out[0], 2 * r, out[2]], colour, 0, MAT.foliage);
      tri(belt[i], belt[(i + 1) % 4], foot, [out[0], -2 * r, out[2]], low, 0.3, MAT.foliage);
    }
  };

  // A roof that is a ring round an open court: slopes out to the eaves and in to the opening.
  // hole: the opening (rectangle inside R). porch: which sides carry a walk behind columns, pd deep.
  const ring = (R, ex, hole, porch, pd, o) => {
    const Wl = { ua: hole.ua - (porch.ua ? pd : 0), ub: hole.ub + (porch.ub ? pd : 0), va: hole.va - (porch.va ? pd : 0), vb: hole.vb + (porch.vb ? pd : 0) };
    const M = {
      ua: porch.ua ? Wl.ua : (R.ua + hole.ua) / 2, ub: porch.ub ? Wl.ub : (R.ub + hole.ub) / 2,
      va: porch.va ? Wl.va : (R.va + hole.va) / 2, vb: porch.vb ? Wl.vb : (R.vb + hole.vb) / 2,
    };
    const E = { ua: hole.ua + 0.25, ub: hole.ub - 0.25, va: hole.va + 0.25, vb: hole.vb - 0.25 };
    const dOut = Math.min(M.ua - R.ua, R.ub - M.ub, M.va - R.va, R.vb - M.vb);
    const rise = clamp(pitch * dOut, 0.35, 2.4), k = rise / Math.max(dOut, 0.1);
    const ridgeY = eaveY + rise;
    const dIn = Math.max(E.ua - M.ua, M.ub - E.ub, E.va - M.va, M.vb - E.vb);
    const yE = Math.max(ridgeY - pitch * dIn, eaveY - 0.5);
    const cor = (r) => [[r.ua, r.va], [r.ub, r.va], [r.ub, r.vb], [r.ua, r.vb]];
    const sides = ['va', 'ub', 'vb', 'ua'];
    const cm = cor(M), ce = cor(E), cr = cor(R), cw = cor(Wl), ch = cor(hole);
    const cM = cm.map(([u, v]) => P(u, v, ridgeY)), cE = ce.map(([u, v]) => P(u, v, yE));
    const centre = P((hole.ua + hole.ub) / 2, (hole.va + hole.vb) / 2, 0);
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4, s = sides[i], e = ex[s];
      // outer corners pushed out by the overhangs; this trapezoid's own eave height keeps it flat
      const outC = (c) => {
        const [u, v] = cr[c];
        return P(u + (u === R.ua ? -ov(ex.ua) : ov(ex.ub)), v + (v === R.va ? -ov(ex.va) : ov(ex.vb)), eaveY - k * ov(e));
      };
      const A = outC(i), B = outC(j);
      slope(A, B, cM[j], cM[i], i % 2 ? tileB : tileA);
      slope(cE[j], cE[i], cM[i], cM[j], i % 2 ? tileA : tileB);
      ink(A, B, e);
      ink(cM[i], cM[j], 'ridge');
      ink(cE[i], cE[j], 'side');
      eaveUnits(A, B, cM[i], e, i % 2 ? tileB : tileA);
      eaveUnits(cE[j], cE[i], cM[i], 'side', i % 2 ? tileA : tileB);
      covers(cM[i], cM[j], RIDGE_R);
      covers(A, cM[i]);
      // the court wall under this side, as high as the roof above it
      const dm = Math.abs(s[0] === 'u' ? Wl[s] - M[s] : Wl[s] - M[s]), de = Math.abs(E[s] - M[s]) || 1;
      const top = ridgeY - (ridgeY - yE) * clamp(dm / de, 0, 1);
      const wa = P(cw[i][0], cw[i][1], y0), wb = P(cw[j][0], cw[j][1], y0);
      const hint = sub(centre, P((cw[i][0] + cw[j][0]) / 2, (cw[i][1] + cw[j][1]) / 2, 0));
      quad(wa, wb, P(cw[j][0], cw[j][1], top), P(cw[i][0], cw[i][1], top), hint, porch[s] ? o.walk ?? o.wall : o.wall, porch[s] ? 0.9 : 0.5);
      // columns along a porch side, on the edge of the opening
      if (porch[s]) {
        const len = Math.hypot(ch[j][0] - ch[i][0], ch[j][1] - ch[i][1]);
        const gaps = clamp(Math.round(len / o.spacing), 1, o.maxGaps);
        // corner columns belong to the side that starts there; a lone porch side also closes its far end
        const last = porch[sides[j]] ? gaps - 1 : gaps;
        for (let c = 0; c <= last; c++) {
          const t = c / gaps;
          column(ch[i][0] + (ch[j][0] - ch[i][0]) * t, ch[i][1] + (ch[j][1] - ch[i][1]) * t, groundY, yE + 0.12, o.colSize, stone);
        }
      }
    }
    // floor: the walk, then the garden or the basin in the opening
    quad(P(Wl.ua, Wl.va, groundY + 0.04), P(Wl.ub, Wl.va, groundY + 0.04), P(Wl.ub, Wl.vb, groundY + 0.04), P(Wl.ua, Wl.vb, groundY + 0.04), UP, o.floor, 0.35);
    const g = o.inset;
    if (o.fill) quad(P(hole.ua + g, hole.va + g, groundY + 0.1), P(hole.ub - g, hole.va + g, groundY + 0.1), P(hole.ub - g, hole.vb - g, groundY + 0.1), P(hole.ua + g, hole.vb - g, groundY + 0.1), UP, o.fill, 0.15);
    if (o.shrubs) {
      const green = new THREE.Color(TREE_CROWN[Math.floor(rand() * TREE_CROWN.length)]).multiplyScalar(1.25);
      const hw = hole.ub - hole.ua, hd = hole.vb - hole.va;
      for (let c = 0; c < o.shrubs; c++) {
        // the first is a small tree that shows over the roofs, the rest are bushes
        const r = Math.min(0.9 + rand() * 0.6, Math.min(hw, hd) * 0.4);
        const h = c === 0 ? (eaveY - groundY) * (0.85 + rand() * 0.4) : r * (2 + rand());
        shrub(hole.ua + hw * (0.3 + 0.4 * rand()), hole.va + hd * (0.28 + 0.44 * (o.shrubs > 1 ? c / (o.shrubs - 1) : 0.5)), r, h, green);
      }
    }
  };

  const paving = new THREE.Color(PAVING), inner = plaster.clone().multiplyScalar(0.93);
  const atrium = (R, ex) => {
    const w = R.ub - R.ua, d = R.vb - R.va;
    const hs = clamp(Math.min(w, d) * 0.3, 2.0, 3.4);       // a small opening over the basin
    const hu = w >= d ? hs * 1.3 : hs, hv = w >= d ? hs : hs * 1.3;
    const cu = (R.ua + R.ub) / 2, cv = (R.va + R.vb) / 2;
    ring(R, ex, { ua: cu - hu / 2, ub: cu + hu / 2, va: cv - hv / 2, vb: cv + hv / 2 }, {}, 0,
      { wall: inner, floor: paving, fill: new THREE.Color(IMPLUVIUM), inset: 0.45, shrubs: 0 });
    features.push('atrium');
  };
  const peristyle = (R, ex) => {
    // a court set by the plan is as open as its lot allows, so its columns show from the roofs
    const r = lot.court === 'peristyle' ? clamp(Math.min(R.ub - R.ua, R.vb - R.va) * 0.22, 2.2, 3.2) : clamp(Math.min(R.ub - R.ua, R.vb - R.va) * 0.28, 2.4, 4.2);
    const pd = clamp(r - 1.3, 1.0, 1.9);
    ring(R, ex, { ua: R.ua + r, ub: R.ub - r, va: R.va + r, vb: R.vb - r }, { ua: true, ub: true, va: true, vb: true }, pd,
      { wall: inner, walk: plaster.clone().multiplyScalar(0.78), floor: paving, fill: new THREE.Color(GARDEN_DEEP), inset: 0.35, shrubs: 2, spacing: 2.6, maxGaps: 4, colSize: 0.42 });
    features.push('peristyle');
  };

  const whole = { ua, ub, va, vb };
  const corner = !!(EX.ua || EX.ub);
  // A court is cut out of the roof's rectangle; on a lot that does not fill it, the lot's own walls would
  // cross the opening. Such a lot gets a plain roof.
  const square = m.area >= 0.88 * W * D;

  if (type === 'domus') {
    const small = Math.min(W, D);
    if (lot.court === 'peristyle' && square && small >= 8) peristyle(whole, EX);   // set by the plan
    else if (small < 7.5 || !square) {
      if (lot.roof === 'lean' && D <= 10) lean(whole, EX, eaveY); else pitched(whole, EX, 'u', eaveY, corner && lot.roof === 'hip');
    } else if (D >= 17 && W >= 8) {
      // the atrium towards the street, the garden behind it
      const cut = va + clamp(W, 7.5, D * 0.45);
      atrium({ ua, ub, va, vb: cut }, { ...EX, vb: false });
      peristyle({ ua, ub, va: cut, vb }, { ...EX, va: false });
    } else if (D >= 11 && small >= 8.5) peristyle(whole, EX);
    else atrium(whole, EX);
  } else if (type === 'insula' && square && m.area > COURT_AREA && Math.min(W, D) >= 11) {
    // a big block round its own court, an arcade of piers on the far side
    const r = clamp(Math.min(W, D) * 0.27, 3, 5);
    ring(whole, EX, { ua: ua + r, ub: ub - r, va: va + r, vb: vb - r }, { vb: true }, Math.min(1.6, r - 1.4),
      { wall: inner, floor: paving, fill: null, inset: 0, shrubs: 0, spacing: 3, maxGaps: 4, colSize: 0.6 });
    features.push('court');
  } else {
    let R = whole, ex = EX;
    // now and then one end of an insula is a flat terrace behind its parapet
    if (type === 'insula' && W >= 9.5 && rand() < 0.14) {
      const left = rand() < 0.5, tw = W * (0.3 + rand() * 0.12), yT = eaveY - 0.85;
      const cut = left ? ua + tw : ub - tw;
      const T = left ? { ua, ub: cut, va, vb } : { ua: cut, ub, va, vb };
      quad(P(T.ua, T.va, yT), P(T.ub, T.va, yT), P(T.ub, T.vb, yT), P(T.ua, T.vb, yT), UP, new THREE.Color(TERRACE), 0.2);
      quad(P(cut, va, yT), P(cut, vb, yT), P(cut, vb, eaveY), P(cut, va, eaveY), left ? hintOf.ua : hintOf.ub, wallCol, 0);
      // the parapet's top line, where it is not a party wall
      for (const s of ['va', 'vb', left ? 'ua' : 'ub']) {
        if (!EX[s]) continue;
        const [p, q] = s === 'va' ? [P(T.ua, va, eaveY), P(T.ub, va, eaveY)] : s === 'vb' ? [P(T.ua, vb, eaveY), P(T.ub, vb, eaveY)] : [P(T[s], va, eaveY), P(T[s], vb, eaveY)];
        ink(p, q, EX[s]);
      }
      R = left ? { ua: cut, ub, va, vb } : { ua, ub: cut, va, vb };
      ex = left ? { ...EX, ua: 'side' } : { ...EX, ub: 'side' };
      features.push('terrace');
    }
    const w = R.ub - R.ua;
    if (lot.roof === 'lean' && D <= 10 && !features.includes('terrace')) lean(R, ex, eaveY);
    else if (type === 'warehouse') pitched(R, ex, w >= D ? 'u' : 'v', eaveY, false);
    else if (lot.roof === 'hip' && corner) pitched(R, ex, w >= D ? 'u' : 'v', eaveY, true);
    else if (lot.roof === 'hip' && D > w * 1.3 && rand() < 0.5) pitched(R, ex, 'v', eaveY, false);   // gable end to the street
    else pitched(R, ex, 'u', eaveY, false);
  }

  // Ink on the block corners: where two exposed walls meet. Eaves and ridges came with the roofs.
  for (let i = 0; i < n; i++) {
    if (shared.has(i) || shared.has((i + n - 1) % n)) continue;
    const a = poly[i];
    edges.push([a[0], groundY, a[1], a[0], eaveY - BAND, a[1], 'corner']);   // stops under the eave, so it never pokes through the roof
  }
  return finish();

  function finish() {
    return {
      positions: new Float32Array(pos),
      normals: new Float32Array(nor),
      colors: new Float32Array(col),
      heights: new Float32Array(hgt),
      shades: new Float32Array(shd),
      mats: new Float32Array(mts),
      ruvs: new Float32Array(ruv),
      pieces,
      windows: windowCount,
      shutters: shutterCount,
      fittings,
      sills,
      leaves: leafBoxes,
      edges,
      triangles: tris,
      type,
      openings,
      features,
    };
  }
}
