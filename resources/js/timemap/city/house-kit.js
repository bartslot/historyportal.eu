import * as THREE from 'three';
import {
  PLASTER, PLASTER_RARE, ROOF, WINDOW, OPENING_DEEP, SHOP_DEEP, TIMBER, TIMBER_DARK, BRICK, TERRACE, LINEN, IMPLUVIUM,
  GARDEN_DEEP, PAVING, STONE, TREE_TRUNK,
} from './palette.js';
import { MAT } from './wash-material.js';
import { crackLines, dripLines } from './solid.js';
import { DETAIL } from './detail-marks.js';
import { wallRuv } from './wash-look.js';
import { clothUv, grainUv } from './piece-look.js';
import { slopeFrame, placeEaveUnits, placeImbrexRun, RIDGE_R, COVER_R } from './pieces/roofs.js';
import { wallBox, placeShutter, placeBalcony, SHUTTER_ANGLES } from './pieces/facades.js';
import { place } from './pieces/geometry.js';
import { splitConvex, roofFaces, wallProfile, SAME_CORNER } from './roof-plan.js';
import { overK, openingJitter, ownStream, agedRoof, sagPieces, sagShares } from './hand.js';

// One generated Roman house, by type:
//   insula    3-5 floors: a row of tabernae (real recesses) on the street, a string course, small windows,
//             now and then a timber balcony (maenianum), a brick-faced ground floor, a flat terrace section,
//             and on a large lot an inner court with an arcade on one side.
//   shop      a small one- or two-floor house with one or two tabernae.
//   domus     low blank walls, one door, the roof a ring round an atrium opening and/or a peristyle garden.
//   warehouse blank walls, slit windows, a wide door, a long plain roof.
// Walls follow the lot polygon, and so do the roofs (roof-plan.js): low pitched slopes rising from the
// eaves, an overhang only where no neighbour stands; courts and terraces are laid out in the lot's own
// frame (u along the street, v into the lot), on lots of four corners. Pure: same lot + seed, same house. No scene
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
export const VERGE = 0.2;         // how far a roof stands out over an exposed gable end
/** Over a party wall or a close neighbour the roof still reaches this far, so the narrow gap (ambitus) between two
 *  houses is roofed over instead of showing as a pale slit of wall between their roofs. */
export const PARTY_OVER = 0.25;
export const PITCH_MIN = Math.tan((15 * Math.PI) / 180);   // roof rise per metre of run
export const PITCH_MAX = Math.tan((22 * Math.PI) / 180);
export const SKIRT = 1.5;        // walls reach this far below the ground point, so a slope never shows a gap
/**
 * Step 15 (Bart 12-21, "we still have the tower houses"): the most a wall may reach under its house's ground. Rome's
 * own ground (node, the whole plan on its terrain.pmtiles) gives podiums up to 6.9 m (a hall on the Oppian's slope) and
 * deep feet up to 41 m in the plan, 55 m beyond it (to the coarsest tiles' valleys a few kilometres off, hidden by the
 * drawn hill); a misread pixel gave 226 m. Anything over these is a bad height, cut back (and logged once).
 */
export const PODIUM_MAX = 12;
export const DEEP_MAX = 60;
let feetClamped = 0;
/**
 * A wall's reach under its ground, within PODIUM_MAX and DEEP_MAX.
 * @param {number} podium metres under the door to the lowest ground round the house
 * @param {number} deep metres further down to the lowest ground the map may drape there
 * @param {string} [what] for the log
 * @returns {{podium: number, deep: number}}
 */
export function clampFeet(podium, deep, what = 'house') {
  const p = Math.min(Number.isFinite(podium) ? Math.max(0, podium) : 0, PODIUM_MAX);
  const d = Math.min(Number.isFinite(deep) ? Math.max(0, deep) : 0, DEEP_MAX);
  if ((p !== podium && podium > 0) || (d !== deep && deep > 0)) {
    if (!feetClamped && typeof console !== 'undefined') console.warn(`[city] ${what}: walls ${podium?.toFixed?.(1)} m + ${deep?.toFixed?.(1)} m under the ground cut to ${p.toFixed(1)} + ${d.toFixed(1)} (a bad ground height; more may follow unlogged)`);
    feetClamped++;
  }
  return { podium: p, deep: d };
}
/** How many walls clampFeet has cut back so far. */
export const feetClampedCount = () => feetClamped;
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
const BAND = 1.0;                // the darker wash under the eaves (the shadow of the overhang; step 6: deeper, so it shows below the overhang from above, hatched near)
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
 * A ring [x, z] with no corner standing twice: a corner whose edge to the next is shorter than SAME_CORNER is dropped,
 * with that edge's entry of `inf`.
 * @template T
 * @param {number[][]} ring @param {T[]} inf per edge
 * @returns {{ring:number[][], inf:T[], at:((i:number) => number)|null}} at: where corner i of the old ring is now (null
 *   when nothing was dropped)
 */
export function dedupeCorners(ring, inf) {
  const n = ring.length;
  const keep = ring.map((p, i) => Math.hypot(ring[(i + 1) % n][0] - p[0], ring[(i + 1) % n][1] - p[1]) >= SAME_CORNER);
  const kept = keep.filter(Boolean).length;
  if (kept === n || kept < 3) return { ring, inf, at: null };
  const index = [];
  let k = 0;
  keep.forEach((on, i) => { index[i] = on ? k++ : -1; });
  // a dropped corner is the one after it
  const at = (i) => { let j = i; while (!keep[j % n]) j++; return index[j % n]; };
  return { ring: ring.filter((_, i) => keep[i]), inf: inf.filter((_, i) => keep[i]), at };
}

/**
 * The two ends of the line a slope's tile rows are laid from: its longest piece of eave (an edge of the slope's ring
 * that lies on one of its own eaves, `mine`), lifted by `up`. Where the slope keeps no piece of its eave (cut away by
 * the slope of a nearly parallel eave beside it) the line is its eave edge of the part, at the eaves' height `y`,
 * and of those the longest: an edge without length (a corner standing twice) gives no direction and is never taken.
 * Last of all the slope's longest edge at its lowest.
 * @param {{edge:number, group?:number[], ring:Array<{x:number, z:number, d:number, label:string}>}} f a face of roofFaces
 * @param {number[][]} pts the part's ring [x, z]
 * @param {(label:string) => boolean} mine @param {(p:{x,z,d}) => number[]} up @param {number} y
 * @returns {number[][]} [a, b], [x, y, z] each
 */
export function slopeBase(f, pts, mine, up, y) {
  const m = f.ring.length, run = (p, q) => Math.hypot(q.x - p.x, q.z - p.z);
  let base = null, bl = SAME_CORNER;
  for (let i = 0; i < m; i++) {
    const p = f.ring[i], q = f.ring[(i + 1) % m], l = run(p, q);
    if (mine(p.label) && l > bl) { bl = l; base = [up(p), up(q)]; }
  }
  if (base) return base;
  for (const e of [f.edge, ...(f.group ?? [])]) {
    const a = pts[e], b = pts[(e + 1) % pts.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l > bl) { bl = l; base = [[a[0], y, a[1]], [b[0], y, b[1]]]; }
  }
  if (base) return base;
  const low = Math.min(...f.ring.map((p) => p.d));
  bl = -1;
  for (let i = 0; i < m; i++) {
    const p = f.ring[i], q = f.ring[(i + 1) % m], l = run(p, q) - 1e3 * (Math.max(p.d, q.d) - low);
    if (l > bl) { bl = l; base = [up(p), up(q)]; }
  }
  return base;
}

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
 * @param {{polygon:number[][], floors:number, roof:'gable'|'hip'|'lean', shops?:boolean, seed?:number, court?:'peristyle', lower?:Object<string,number>,
 *          front?:number[], shared?:number[], type?:'insula'|'domus'|'shop'|'warehouse', podium?:number, deep?:number}} lot
 *          polygon and front in local metres [x, z]; podium: the walls reach this much further down (to the lowest
 *          ground round the house); deep: and this much more where the terrain is drawn in depth (see y0 below)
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
  // step 12: a hall on a slope stands on a podium down to its lowest corner (step 14: every house, lot.podium, see
  // street-scene.js). lot.deep: further down to the lowest the map may drape there from coarser tiles; that part of the
  // wall carries a negative height, by how far it reaches under the plain foot, and the wash lifts it back up unless
  // the terrain is drawn in depth with the houses (uDeep in wash-material.js)
  const yFoot = groundY - SKIRT - (lot.podium ?? 0), deep = Math.max(0, lot.deep ?? 0);
  const y0 = yFoot - deep;
  // round 4: neighbours differ: how high the eaves lie over the floors, how steep the roof, how old its tiles, which way its
  // ridge runs, and here and there a room built up over the middle of it, under a roof of its own
  const randH = ownStream(lot.seed, 17), plainLot = !lot.monument;
  const lift = plainLot ? randH() ** 1.3 * (floors > 1 ? 0.95 : 0.6) : (randH(), 0);
  const age = [randH(), randH(), randH()], ridgeWay = randH(), roomOn = randH(), roomAt = [randH(), randH(), randH(), randH(), randH()];
  const eaveY = groundY + floors * FLOOR_H + lift;
  const front = lot.front ?? [cx, cz];

  // Colours. A warehouse and one insula in seven show brick; one house in eight an ochre or red finish.
  const plaster = new THREE.Color(rand() < 0.125 ? PLASTER_RARE[Math.floor(rand() * PLASTER_RARE.length)] : PLASTER[Math.floor(rand() * PLASTER.length)]);
  const roofBase = new THREE.Color(ROOF[Math.floor(rand() * ROOF.length)]).multiplyScalar(0.93 + rand() * 0.12);   // age and warmth
  if (plainLot) roofBase.copy(agedRoof(roofBase, age[0]));
  const tiles = (c) => ({ eave: c.clone().multiplyScalar(1.03), ridge: c.clone().multiplyScalar(0.94) });   // an even, pale wash
  const stepCol = roofBase.clone().multiplyScalar(0.7);
  const tileA = tiles(roofBase), tileB = tiles((plainLot && age[1] < 0.22 ? agedRoof(roofBase, age[2] * 0.62) : roofBase.clone()).multiplyScalar(0.94 + rand() * 0.1));   // one side in four or five laid at another time
  const pitch = PITCH_MIN + rand() * (PITCH_MAX - PITCH_MIN);
  const brick = new THREE.Color(BRICK).multiplyScalar(0.95 + rand() * 0.1);
  const brickBase = (type === 'warehouse' ? rand() < 0.6 : type === 'insula' && rand() < 0.15) && !lot.monument;
  // a public building (a bath, a temple hall: lot.monument) is faced in travertine and stucco, a shade paler than a house
  if (lot.monument) plaster.set(STONE).lerp(new THREE.Color(PLASTER[0]), 0.4);
  const wallCol = type === 'warehouse' && brickBase ? brick : plaster;
  const baseCol = brickBase ? brick : plaster;                 // the ground floor of the street wall
  const randC = seeded((((lot.seed ?? 1) >>> 0) ^ 0xc4ac) >>> 0);   // near: the cracks and the rain's strokes, their own stream
  const reveal = baseCol.clone().multiplyScalar(0.88);
  const soffit = baseCol.clone().multiplyScalar(0.74);
  const course = plaster.clone().multiplyScalar(1.05);
  const courseShadow = plaster.clone().multiplyScalar(0.86);
  const dark = new THREE.Color(OPENING_DEEP);
  const window_ = new THREE.Color(WINDOW);
  const timber = new THREE.Color(TIMBER), timberDark = new THREE.Color(TIMBER_DARK);
  const stone = new THREE.Color(STONE);
  const trunkCol = new THREE.Color(TREE_TRUNK);

  const pos = [], nor = [], col = [], hgt = [], shd = [], mts = [], ruv = [];
  let wallCtx = null;   // look/wash: the wall being built (wallOf), so its faces cut round openings share one wash
  const edges = [], openings = [], features = [], protrusions = [];
  // no-overlap.js: what hangs on a wall (a balcony, an awning) never reaches into another building. lot.clear (street-scene.js
  // wallClearance): the walls with a building within reach, and the height it stands to; lot.hang(ring, y), when given,
  // looks at the very piece (its footprint and its lowest point) instead of the whole wall
  const hangs = (w, y, ring) => {
    if (!lot.clear || lot.clear[w.i] === undefined || lot.clear[w.i] <= y) return true;
    return lot.hang ? lot.hang(ring, y) : false;
  };
  const pieces = { eave: [], imbrex: [], antefix: [], box: [], amphora: [], dolium: [], bowl: [], bushA: [], bushB: [], smallTree: [] };
  let tris = 0, windowCount = 0, shutterCount = 0, fittings = 0, sills = 0, leafBoxes = 0;
  const randE = seeded((((lot.seed ?? 1) >>> 0) ^ 0x2be7) >>> 0);     // the pen's strokes under the eaves (near only)
  const randP = seeded((((lot.seed ?? 1) >>> 0) ^ 0x51f15e) >>> 0);   // shop fittings: their own stream too
  const randW = seeded((((lot.seed ?? 1) >>> 0) ^ 0x3a7e5) >>> 0);    // step 8: the wares' glaze and the shop shelves (near only)
  const randA = seeded((((lot.seed ?? 1) >>> 0) ^ 0xa3e1) >>> 0);     // step 8: which awnings are hung (both levels)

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
    // round 2: a face that lies square to its hint takes the hint itself for its normal. Worked out per triangle it differed in the
    // last digits, which 8 bits rounded one way here and the other there, and the patterns laid along a wall jumped at its seams
    if (dot(nrm, hint) > 0.99999 && dot(hint, hint) < 1.00001) nrm = hint;
    if (!uv && (mat === MAT.plaster || mat === MAT.stone)) [ua, ub, uc] = wallRuv(a, b, c, nrm, wallCtx) ?? [null, null, null];   // look/wash: the face's ends
    for (const [p, colour, t] of [[a, ca, ua], [b, cb, ub], [c, cc, uc]]) {
      pos.push(p[0], p[1], p[2]);
      nor.push(nrm[0], nrm[1], nrm[2]);
      col.push(colour.r, colour.g, colour.b);
      hgt.push(deep > 0 && p[1] < yFoot - 1e-4 ? p[1] - yFoot : Math.max(0, p[1] - groundY));
      shd.push(shade);
      mts.push(mat);
      ruv.push(t ? t[0] : 0, t ? t[1] : 0);
    }
    tris++;
  };
  const quad = (a, b, c, d, hint, colour, shade, mat, uv = mat === MAT.timber ? grainUv(a, b, c) : null) => { tri(a, b, c, hint, colour, shade, mat, uv && [uv[0], uv[1], uv[2]]); tri(a, c, d, hint, colour, shade, mat, uv && [uv[0], uv[2], uv[3]]); };
  // A roof slope: a, b on the eave, c, d on the ridge (d may be left out: a hip end). The tile field is
  // laid from the eave; the wash deepens a little towards the ridge.
  const slope = (a, b, c, d, t) => {
    const fr = slopeFrame(a, b, c);
    if (detail && d && sagPieces(Math.hypot(b[0] - a[0], b[2] - a[2])) > 1) {   // round 4: its eave and its ridge in pieces (roofOn)
      const R = [], mix = (p, q, k) => p.map((v, i) => v + (q[i] - v) * k), run = (p, q, cp, cq) => { R.push([p, cp]); if (Math.abs(p[1] - q[1]) < 0.05) for (const k of sagShares(Math.hypot(q[0] - p[0], q[2] - p[2]))) R.push([mix(p, q, k), cp]); };
      run(a, b, t.eave); run(b, c, t.eave); run(c, d, t.ridge); run(d, a, t.ridge);
      const mid = [0, 1, 2].map((i) => (a[i] + b[i] + c[i] + d[i]) / 4), cm = t.eave.clone().lerp(t.ridge, 0.5);
      for (let i = 0; i < R.length; i++) { const [p, cp] = R[i], [q, cq] = R[(i + 1) % R.length]; tri(mid, p, q, UP, [cm, cp, cq], 0, MAT.roof, [fr.uv(mid), fr.uv(p), fr.uv(q)]); }
      return;
    }
    tri(a, b, c, UP, [t.eave, t.eave, t.ridge], 0, MAT.roof, [fr.uv(a), fr.uv(b), fr.uv(c)]);
    if (d) tri(a, c, d, UP, [t.eave, t.ridge, t.ridge], 0, MAT.roof, [fr.uv(a), fr.uv(c), fr.uv(d)]);
  };
  const ink = (a, b, cls, joint = 0) => { if (cls) edges.push([a[0], a[1], a[2], b[0], b[1], b[2], cls, joint]); };
  // near, a long level line is laid in pieces, so that it dips and rises with the roof under it (hand.js sagPieces); the pen
  // does not lift between them (joint: 1 runs on from the piece before, 2 into the next)
  const inkLong = (a, b, cls) => {
    const k = detail && Math.abs(a[1] - b[1]) < 0.05 ? sagPieces(Math.hypot(b[0] - a[0], b[2] - a[2])) : 1;
    const at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    for (let j = 0; j < k; j++) ink(at(j / k), at((j + 1) / k), cls, (j ? 1 : 0) + (j < k - 1 ? 2 : 0));
  };
  // Near ring: the kit's roof pieces. An eave gets its units (and a domus its antefixes over the street, not a back house
  // in a yard: lot.back, step 8; not a house round a garden court either, step 9: seen from above along its eaves round
  // the court the row of plaques read as the teeth of a saw);
  // a ridge, hip or verge its run of cover tiles.
  const antefixCol = roofBase.clone().multiplyScalar(1.06);
  const eaveUnits = (a, b, inner, cls, t = tileA) => {
    if (!wantEaves || !cls) return;
    placeEaveUnits(pieces.eave, a, b, inner, t.eave, cls === 'eave' && type === 'domus' && !lot.back && !lot.court ? pieces.antefix : null, antefixCol);
  };
  // An eave's ink and its tile ends. Near, the line runs along the foot of the tile lips, in front of them (on the
  // eave edge itself the cover ends hide it every 60 cm and it reads as a dashed line).
  const eaveEdge = (a, b, inner, cls, t = tileA) => {
    if (!cls) return;
    if (!wantEaves) { inkLong(a, b, cls); return; }
    eaveUnits(a, b, inner, cls, t);
    const fr = slopeFrame(a, b, inner);
    const z = fr.f.map((v) => -v), y = fr.n, x = [y[1] * z[2] - y[2] * z[1], y[2] * z[0] - y[0] * z[2], y[0] * z[1] - y[1] * z[0]];
    const at = (p, dx, dy, dz) => [p[0] + x[0] * dx + y[0] * dy + z[0] * dz, p[1] + x[1] * dx + y[1] * dy + z[1] * dz, p[2] + x[2] * dx + y[2] * dy + z[2] * dz];
    inkLong(at(a, 0, -0.155, 0.085), at(b, 0, -0.155, 0.085), cls);   // 12-21: along the foot of the arches, outside them: inside, it showed between them as a row of ticks
    // step 9: no pen arc over each cover end any more: under a pixel wide at normal size they broke into dots and read as
    // a saw blade along the eave (Mac review, step 7); the eave is the one plain line and the cover ends a soft row of
    // rounded ends (pieces/roofs.js)
  };
  const coverCol = roofBase.clone().multiplyScalar(0.99);
  const covers = (a, b, r = COVER_R) => {
    if (!detail) return;
    const k = Math.abs(a[1] - b[1]) < 0.05 ? sagPieces(Math.hypot(b[0] - a[0], b[2] - a[2])) : 1, at = (t) => a.map((v, i) => v + (b[i] - v) * t);
    for (let j = 0; j < k; j++) placeImbrexRun(pieces.imbrex, at(j / k), at((j + 1) / k), coverCol, r);
  };

  // ---- walls ------------------------------------------------------------------------------------------
  const wallOf = (i) => {
    const a = poly[i], b = poly[(i + 1) % n];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const dx = (b[0] - a[0]) / (len || 1), dz = (b[1] - a[1]) / (len || 1);
    let nx = dz, nz = -dx;
    if ((cx - (a[0] + b[0]) / 2) * nx + (cz - (a[1] + b[1]) / 2) * nz > 0) { nx = -nx; nz = -nz; }
    const out = [nx, 0, nz];
    // s metres along the edge, y up, o metres out of the wall (negative: into the house)
    return { i, len, out, dir: [dx, 0, dz], sh: wallShade?.[i] ?? 0, at: (s, y, o = 0) => [a[0] + dx * s + nx * o, y, a[1] + dz * s + nz * o] };
  };
  const rect = (w, s0, s1, yb, yt, colour, o = 0, shade = w.sh, mat = MAT.plaster) => {
    const k = wallCtx; wallCtx = w;
    quad(w.at(s0, yb, o), w.at(s1, yb, o), w.at(s1, yt, o), w.at(s0, yt, o), w.out, colour, shade, mat);
    wallCtx = k;
  };
  // A painted opening (far houses): ruv runs 0..1 across and up it, so the wash paints a stone frame, a pen line round
  // it and the glazing bars by its size on screen (wash-material.js MAT.window), and the wall's hatching stays off it.
  const pane = (w, s0, s1, yb, yt, colour, o = LIFT, mat = MAT.window) => {
    const a = w.at(s0, yb, o), b = w.at(s1, yb, o), c = w.at(s1, yt, o), d = w.at(s0, yt, o);
    tri(a, b, c, w.out, colour, w.sh, mat, [[0, 0], [1, 0], [1, 1]]);
    tri(a, c, d, w.out, colour, w.sh, mat, [[0, 0], [1, 1], [0, 1]]);
  };
  // the shadow of the overhang on the wall under it
  // The band stops a few centimetres under the roof: its top edge would lie in the roof plane, 0.45 m up the slope
  // from the eave, and show through the tiles as a broken pale line.
  const eaveBand = (w) => {
    const top = eaveY - 0.05;
    // round 2: the wall's own colour, and how far under the eave each corner is: the wash (WALL_LOOK_MAIN) paints the shadow
    // there as pen hatching with a torn edge
    // round 4: near, in pieces that follow the eave's dips, a finger in front of the wall, which runs on up behind them
    const lo = eaveY - BAND - 0.01, k = detail ? sagPieces(w.len) : 1, o = k > 1 ? 0.012 : 0;
    if (k > 1) rect(w, 0, w.len, eaveY - BAND, eaveY - 0.3, wallCol);
    for (let j = 0; j < k; j++) {
      const s0 = (w.len * j) / k, s1 = (w.len * (j + 1)) / k;
      const a = w.at(s0, lo, o), b = w.at(s1, lo, o), c = w.at(s1, top, o), d = w.at(s0, top, o);
      tri(a, b, c, w.out, wallCol, w.sh, MAT.band, [[s0, top - lo], [s1, top - lo], [s1, 0]]);
      tri(a, c, d, w.out, wallCol, w.sh, MAT.band, [[s0, top - lo], [s1, 0], [s0, 0]]);
    }
  };
  // A wall rectangle with rectangular holes {s0, s1, y0, y1, depth, back} cut out of it, each hole a real
  // recess: its back `depth` behind the wall, four reveals, a fine ink line round the mouth.
  const holedRect = (w, s0, s1, yb, yt, colour, holes) => {
    // round 2: each piece of wall between the holes reaches as far up and down as it can before it meets one. Cut row by row the
    // windows' uneven heads left strips a centimetre high, which the wash drew as a dotted white line along them. Pieces
    // overlap, which shows nowhere: a wall's paint goes by where it is
    const done = new Set();
    const piece = (a, b, ya, yc) => {
      let lo = yb, hi = yt;
      for (const h of holes) if (h.s0 < b - 1e-4 && h.s1 > a + 1e-4) { if (h.y1 <= ya + 1e-6) lo = Math.max(lo, h.y1); else if (h.y0 >= yc - 1e-6) hi = Math.min(hi, h.y0); }
      const key = [a, b, lo, hi].map((v) => v.toFixed(3)).join();
      if (!done.has(key)) { done.add(key); rect(w, a, b, lo, hi, colour); }
    };
    const ys = [...new Set([yb, yt, ...holes.flatMap((h) => [h.y0, h.y1])])].filter((y) => y >= yb && y <= yt).sort((p, q) => p - q);
    for (let i = 0; i < ys.length - 1; i++) {
      const ya = ys[i], yc = ys[i + 1];
      if (yc - ya < 1e-6) continue;
      const act = holes.filter((h) => h.y0 <= ya + 1e-6 && h.y1 >= yc - 1e-6).sort((p, q) => p.s0 - q.s0);
      let cur = s0;
      for (const h of act) {
        if (h.s0 > cur + 1e-4) piece(cur, h.s0, ya, yc);
        cur = Math.max(cur, h.s1);
      }
      if (cur < s1 - 1e-4) piece(cur, s1, ya, yc);
    }
    const side = colour.clone().multiplyScalar(0.9), under = colour.clone().multiplyScalar(0.78), sill = colour.clone().multiplyScalar(1.02);
    const along = w.dir, back = [-along[0], 0, -along[2]];
    for (const h of holes) {
      const d = -h.depth;
      // the back of the recess: a bare one (a side or back wall past the eave ring) is painted as a window, frame and
      // bars by the wash (MAT.window), and gets its pen line round the mouth, so it never reads as a brown patch
      if (h.bare) pane(w, h.s0, h.s1, h.y0, h.y1, h.back, d);
      else rect(w, h.s0, h.s1, h.y0, h.y1, h.back, d, 1, MAT.opening);
      quad(w.at(h.s0, h.y0), w.at(h.s0, h.y0, d), w.at(h.s0, h.y1, d), w.at(h.s0, h.y1), along, side, w.sh);
      quad(w.at(h.s1, h.y0), w.at(h.s1, h.y0, d), w.at(h.s1, h.y1, d), w.at(h.s1, h.y1), back, side, w.sh);
      quad(w.at(h.s0, h.y1), w.at(h.s1, h.y1), w.at(h.s1, h.y1, d), w.at(h.s0, h.y1, d), [0, -1, 0], under, 1);
      quad(w.at(h.s0, h.y0), w.at(h.s1, h.y0), w.at(h.s1, h.y0, d), w.at(h.s0, h.y0, d), UP, sill, w.sh);
      const c = [w.at(h.s0, h.y0, 0.02), w.at(h.s1, h.y0, 0.02), w.at(h.s1, h.y1, 0.02), w.at(h.s0, h.y1, 0.02)];
      for (let k = 0; k < 4; k++) ink(c[k], c[(k + 1) % 4], h.bare ? 'fine' : 'frame');
      if (h.frame) {
        // round 2: a stone lintel laid over the opening and standing out of the wall, as the target's, the pen round it and a
        // firmer line under it for its shadow; the sill under the window is a box (windows())
        const a = h.s0 - 0.17, b = h.s1 + 0.17, y0 = h.y1, y1 = h.y1 + 0.2, o = 0.11, m = MAT.timber;
        quad(w.at(a, y0, o), w.at(b, y0, o), w.at(b, y1, o), w.at(a, y1, o), w.out, surroundCol, w.sh, m);
        quad(w.at(a, y1), w.at(b, y1), w.at(b, y1, o), w.at(a, y1, o), UP, surroundCol, 0, m);
        for (const [s, e] of [[a, -1], [b, 1]]) quad(w.at(s, y0), w.at(s, y0, o), w.at(s, y1, o), w.at(s, y1), along.map((v) => v * e), side, w.sh, m);
        const q = [w.at(a, y0, o + 0.01), w.at(b, y0, o + 0.01), w.at(b, y1, o + 0.01), w.at(a, y1, o + 0.01)];
        ink(q[0], q[1], 'frame'); ink(q[1], q[2], 'fine'); ink(q[2], q[3], 'fine'); ink(q[3], q[0], 'fine');
        ink(w.at(a + 0.04, y0 - 0.05, 0.02), w.at(b + 0.05, y0 - 0.05, 0.02), 'frame');
      }
    }
  };

  // A timber balcony on a wall (w): slab, rail, two brackets, the door behind it (pushed onto `holes`, its bay onto `skip`).
  // Far: painted on the wall. Near: built of the kit's box (deck, posts, rails, X braces, brackets).
  const balconyOn = (w, holes, skip, k, f, bw0, D = 0.95) => {
    const bays = clamp(Math.floor(w.len / WINDOW_BAY), 1, 6);
    const bw = clamp(bw0, 2, w.len - 1), mid = clamp((w.len / bays) * (k + 0.5), bw / 2 + 0.3, w.len - bw / 2 - 0.3);
    const s0 = mid - bw / 2, s1 = mid + bw / 2, yb = groundY + f * FLOOR_H + 0.25, T = 0.14, RH = 0.95;
    // no-overlap.js: nothing hung on a wall reaches into another building (lot.clear: wall -> the height under which a
    // neighbour stands within reach of it, street-scene.js); the draws for it were taken, so nothing else changes
    const hung = [w.at(s0, 0, 0), w.at(s1, 0, 0), w.at(s1, 0, D), w.at(s0, 0, D)].map((p) => [p[0], p[2]]);
    if (!hangs(w, yb - 0.75, hung)) return;
    protrusions.push({ wall: w.i, kind: 'balcony', y0: yb - 0.75, ring: hung });
    holes.push({ s0: mid - 0.5, s1: mid + 0.5, y0: yb + T, y1: Math.min(yb + T + 2.0, eaveY - BAND), depth: 0.25, back: dark });
    if (detail) {
      // near: the door is a recess, the balcony is built of the kit's box (deck, posts, rails, X braces, brackets)
      for (const [p, q] of placeBalcony(pieces.box, w, s0, s1, yb, D, RH, timber, timberDark)) ink(p, q, 'fine');
      ink(w.at(s0, yb + T + RH + 0.04, D), w.at(s1, yb + T + RH + 0.04, D), 'side');
      ink(w.at(s0, yb - 0.02, D + 0.02), w.at(s1, yb - 0.02, D + 0.02), 'side');
    } else {
      rect(w, mid - 0.5, mid + 0.5, yb + T, yb + T + 2.0, dark, LIFT, 1, MAT.opening);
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
    skip.push({ f, k });
    if (!features.includes('balcony')) features.push('balcony');
  };

  // Rows of small windows on the upper floors; `skip` leaves one place free (for a balcony door).
  // Far: a painted quad, and a painted leaf beside it where a shutter stands open. Near: the window is
  // pushed onto `holes` (the caller cuts them out of its wall), with a stone sill and shutter leaves.
  const HALF = (WINDOW_W / 2) * (plainLot ? 0.86 + 0.26 * roomAt[2] : 1), highK = plainLot ? 0.86 + 0.2 * roomAt[3] : 1;   // round 4: each house its own windows
  // look3/facades: which windows are not the common one, from a stream of its own (a wall's other choices stay as they were).
  // A blocked window: Ostia's House of Diana had upper windows walled up about AD 180 (ostia-antica.org regio1/4/4-2.htm)
  const seedV = (((lot.seed ?? 1) >>> 0) ^ 0x71c93) >>> 0, topK = 0.7 + (seedV % 97) / 97 * 0.25, fillCol = plaster.clone().lerp(new THREE.Color(BRICK), 0.3);
  const windows = (w, cap, skip, holes = [], from = 1, plainFar = false) => {
    const randV = seeded((seedV + w.i * 7919) >>> 0), gone = Array.from({ length: 6 }, () => randV() < 0.12);
    const bays = clamp(Math.floor(w.len / WINDOW_BAY), 1, 6);
    const bayW = w.len / bays;
    let done = 0;
    const cracks = [], open = (q) => holes.some((h) => q[0] > h.s0 - 0.12 && q[0] < h.s1 + 0.12 && q[1] > h.y0 - 0.2 && q[1] < h.y1 + 0.12);
    for (let f = from; f < floors; f++) {
      for (let k = 0; k < bays && done < cap; k++) {
        if (skip && [].concat(skip).some((q) => q.f === f && q.k === k)) continue;
        if (rand() < WINDOW_BLANK) continue;
        const mid = clamp(bayW * (k + 0.5) + (rand() - 0.5) * 0.6, HALF + 0.6, Math.max(HALF + 0.6, w.len - HALF - 0.6));   // clear of the corners
        // look army r1, shape (hand.js): each window a little wider or narrower, taller or shorter, higher or lower
        const jit = openingJitter(...(([x, , z]) => [x, f, z])(w.at(mid, 0)), WINDOW_W, WINDOW_H);
        const kind = randV(), blocked = kind < 0.03, small = !blocked && kind < 0.13, miss = randV() < 0.05 || (bays > 2 && gone[k]);
        const fk = floors > 2 && f === floors - 1 ? topK : 1;
        const hw = (HALF + jit[0] / 2) * (small ? 0.55 : 1), wh = (WINDOW_H * highK + jit[1]) * (small ? 0.45 : fk);
        const yb = groundY + f * FLOOR_H + 0.8 + jit[2] + (small ? 0.55 : 0);   // step 6: a little lower, so the deeper eave band clears the top row
        // shutters: 45% of windows (more of the common ones, as the small, blocked and low ones have none), a pair or a single leaf, each on one of four hinge angles
        const has = randS() < SHUTTER_SHARE * 1.2 && !small && !blocked && fk > 0.92, pair = randS() < 0.6, firstSide = randS() < 0.5 ? -1 : 1;
        const angles = [SHUTTER_ANGLES[Math.floor(randS() * 4)], SHUTTER_ANGLES[Math.floor(randS() * 4)]];
        const leaves = has ? (pair ? [[-1, angles[0]], [1, angles[1]]] : [[firstSide, angles[0]]]) : [];
        // not through a corner, the balcony door or another window
        const fits = mid - hw > 0.3 && mid + hw < w.len - 0.3 && !holes.some((h) => h.s0 < mid + hw + 0.1 && h.s1 > mid - hw - 0.1 && h.y0 < yb + wh && h.y1 > yb);
        if (!fits || miss) continue;
        if (blocked) {   // walled up: flush but for a finger, the pen round it and a few courses of its brick
          done++;
          rect(w, mid - hw, mid + hw, yb, yb + wh, fillCol, LIFT * 0.6);
          if (detail) {
            const q = [w.at(mid - hw, yb, 0.05), w.at(mid + hw, yb, 0.05), w.at(mid + hw, yb + wh, 0.05), w.at(mid - hw, yb + wh, 0.05)];
            for (let j = 0; j < 4; j++) ink(q[j], q[(j + 1) % 4], 'fine');
            for (let y = yb + 0.16, r = 0; y < yb + wh - 0.08; y += 0.17, r++) if (randC() < 0.38) {
              const a = mid - hw + randC() * hw * 0.7, b = Math.min(mid + hw, a + hw * (0.5 + randC()));
              ink(w.at(a, y, 0.05), w.at(b, y, 0.05), 'hair');
              for (let u = a + 0.14 + (r % 2) * 0.12; u < b; u += 0.3) ink(w.at(u, y, 0.05), w.at(u, y + 0.17, 0.05), 'hair');
            }
          }
          continue;
        }
        done++;
        windowCount++;
        shutterCount += leaves.length;
        if (detail) {
          // a side or back wall beyond the eave ring keeps the bare recess: no sill, lattice or shutter to see from there
          const dressed = (!plainFar || wantEaves) && (kind * 53.1) % 1 > 0.3;   // round 28: one in three is only its opening, as a hand leaves out what it drew next door
          holes.push({ s0: mid - hw, s1: mid + hw, y0: yb, y1: yb + wh, depth: WINDOW_RECESS, back: window_, bare: !dressed, frame: dressed });
          if (dressed) {
            // the sill: a stone slab standing out, the pen along its face, a firm line under it for its shadow, now and then rain
            const a = mid - hw - 0.14, b = mid + hw + 0.14, o = 0.17;
            wallBox(pieces.box, w, mid, yb - 0.08, 0.07, b - a, 0.16, 0.18, sillCol); sills++;
            ink(w.at(a, yb, o), w.at(b, yb, o), 'fine'); ink(w.at(a, yb - 0.16, o), w.at(b, yb - 0.16, o), 'frame');
            ink(w.at(a, yb, o), w.at(a, yb - 0.16, o), 'fine'); ink(w.at(b, yb, o), w.at(b, yb - 0.16, o), 'fine');
            ink(w.at(a + 0.04, yb - 0.22, 0.02), w.at(b + 0.05, yb - 0.22, 0.02), 'frame');
            if (randC() < DETAIL.rome.streak) for (const [p, q] of dripLines(randC, a, b, yb - 0.2)) ink(w.at(p[0], p[1], 0.02), w.at(q[0], q[1], 0.02), 'hair');
          }
          if (randC() < DETAIL.rome.crack) {
            const e = randC() < 0.5 ? -1 : 1, up = randC() < 0.45;
            for (const [p, q] of crackLines(randC, mid + e * (hw + 0.14), up ? yb + wh + 0.2 : yb - 0.14, up ? Math.PI / 2 - e * 0.5 : -Math.PI / 2 + e * 0.5, 1.25))
              if (q[0] > 0.05 && q[0] < w.len - 0.05 && q[1] < eaveY - 0.1) cracks.push([p, q]);
          }
          for (const [side, angle] of dressed ? leaves : []) {
            leafBoxes++;
            for (const [p, q] of placeShutter(pieces.box, w, mid, yb, hw, side, angle, leafCol)) ink(p, q, 'fine');
          }
        } else {
          pane(w, mid - hw, mid + hw, yb, yb + wh, window_);
          for (const [side, angle] of plainFar ? [] : leaves) {      // far side walls: the window alone
            if (angle >= 90) rect(w, mid + side * (hw + 0.04) + Math.min(0, side) * 0.32, mid + side * (hw + 0.04) + Math.max(0, side) * 0.32, yb - 0.03, yb + wh + 0.03, timber, LIFT, w.sh, MAT.timber);
            else rect(w, mid + Math.min(0, side) * hw, mid + Math.max(0, side) * hw, yb, yb + wh, timber, LIFT * 1.5, w.sh, MAT.timber);
          }
        }
      }
    }
    for (const [p, q] of cracks) if (!open(p) && !open(q)) ink(w.at(p[0], p[1], 0.02), w.at(q[0], q[1], 0.02), 'hair');   // (a crack ran on over the next window; Mac, check 28)
    return bays;
  };
  const sillCol = stone.clone().lerp(plaster, 0.35).multiplyScalar(1.1);
  const surroundCol = stone.clone().lerp(plaster, 0.5).multiplyScalar(1.07);
  const leafCol = timber.clone().lerp(stone, 0.12);   // round 2: weathered boards, paler than the balcony, as the target's
  const frameCol = stone.clone().multiplyScalar(1.02);
  const shopDeep = new THREE.Color(SHOP_DEEP);
  const inside = shopDeep.clone().multiplyScalar(1.12), floorCol = shopDeep.clone().multiplyScalar(1.2);
  const WHITE = new THREE.Color(1, 1, 1);
  // A piece of the Roman kit standing on a point of wall space: upright, turned by the seed, scaled.
  // Step 8: most wares are the target's pale cream pottery, not the kit's red clay: an instance tint over its colours
  // (amphora clay 0.62, 0.28, 0.14 linear; a dolium and a bowl a shade deeper)
  const CREAM = { amphora: new THREE.Color(1.12, 2.15, 3.3), dolium: new THREE.Color(1.36, 2.95, 4.3), bowl: new THREE.Color(1.39, 3.3, 5.0) };
  const pot = (kind, w, sAt, y, o, k) => {
    const a = randP() * Math.PI * 2, c = Math.cos(a) * k, sn = Math.sin(a) * k;
    place(pieces[kind], w.at(sAt, y, o), [c, 0, sn], [0, k, 0], [-sn, 0, c], randW() < 0.7 ? CREAM[kind] : WHITE);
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
        const full = Math.min(3.0, bayW - 0.8) * (0.9 + rand() * 0.1);
        const ow = clamp(Math.max(full * (0.78 + 0.22 * roomAt[k % 5]), Math.min(full, 2.42)), 1.1, 3.0);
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
      rect(w, op.s0, op.s1, groundY, openTop, shop ? shopDeep : dark, -deep, 1, MAT.opening);                    // the dark inside
      quad(w.at(op.s0, groundY), w.at(op.s0, groundY, -deep), w.at(op.s0, openTop, -deep), w.at(op.s0, openTop), w.at(1, 0, 0).map((v, j) => v - w.at(0, 0, 0)[j]), shop ? inside : reveal, shop ? 0.7 : w.sh, shop ? MAT.opening : MAT.plaster);
      quad(w.at(op.s1, groundY), w.at(op.s1, groundY, -deep), w.at(op.s1, openTop, -deep), w.at(op.s1, openTop), w.at(0, 0, 0).map((v, j) => v - w.at(1, 0, 0)[j]), shop ? inside : reveal, shop ? 0.7 : w.sh, shop ? MAT.opening : MAT.plaster);
      quad(w.at(op.s0, openTop), w.at(op.s1, openTop), w.at(op.s1, openTop, -deep), w.at(op.s0, openTop, -deep), [0, -1, 0], soffit, 1);
      if (shop) {
        quad(w.at(op.s0, groundY + 0.03), w.at(op.s1, groundY + 0.03), w.at(op.s1, groundY + 0.03, -deep), w.at(op.s0, groundY + 0.03, -deep), UP, floorCol, 0.5);
        const mid = (op.s0 + op.s1) / 2, ow = op.s1 - op.s0;
        if (!archRise) {
          // the frame: two jamb stones and a lintel, a finger proud of the wall
          for (const sj of [op.s0 - 0.11, op.s1 + 0.11]) wallBox(pieces.box, w, sj, (groundY + openTop) / 2, 0.03, 0.22, openTop - groundY, 0.1, frameCol);
          wallBox(pieces.box, w, mid, openTop + 0.13, 0.03, ow + 0.44, 0.26, 0.12, frameCol);
          fittings += 3;
          for (const sj of [op.s0 - 0.22, op.s1 + 0.22]) ink(w.at(sj, groundY, 0.09), w.at(sj, openTop + 0.26, 0.09), 'frame');
          ink(w.at(op.s0 - 0.22, openTop + 0.26, 0.1), w.at(op.s1 + 0.22, openTop + 0.26, 0.1), 'frame');
          // the mouth itself, inked down both jambs
          for (const sj of [op.s0, op.s1]) ink(w.at(sj, groundY, 0.02), w.at(sj, openTop, 0.02), 'frame');
        }
        // a counter on trestles in the mouth, and the wares: bowls on it, amphorae and a storage jar beside it
        const side = randP() < 0.5 ? -1 : 1;
        const has = randP() < (lot.shops ? 0.92 : 0.6);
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
        if (wantEaves && ow >= 1.8 && randW() < 0.75) {
          // step 8: a shelf on the back wall of the mouth with a row of bowls and jugs, as the target's shops show their wares
          const sy = groundY + 1.45, so = -SHOP_DEPTH + 0.2, sw = ow - 0.4;
          wallBox(pieces.box, w, mid, sy, so, sw, 0.06, 0.34, timberDark);
          fittings++;
          ink(w.at(mid - sw / 2, sy + 0.03, so + 0.18), w.at(mid + sw / 2, sy + 0.03, so + 0.18), 'fine');
          const nw = Math.max(2, Math.floor(sw / 0.5));
          for (let b = 0; b < nw; b++) if (randW() < 0.75) pot(randW() < 0.5 ? 'bowl' : 'amphora', w, mid - sw / 2 + (b + 0.5) * (sw / nw), sy + 0.03, so, randW() < 0.5 ? 1.2 : 0.55);
        }
        if (wantEaves) {
          const other = mid - side * (ow / 2 - 0.4);
          const n = 1 + Math.floor(randP() * 2.6);                   // 1 to 3 jars by the other jamb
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
      // (step 8: only one in three of those drawn: from above they hid the mouths, and read as floating panels, Astra 64)
      const linen = op.kind === 'taberna' && rand() < (lot.shops ? 0.28 : 0.12) ? LINEN[Math.floor(rand() * LINEN.length)] : null;
      const hung = linen ? [w.at(op.s0 - 0.1, 0, 0), w.at(op.s1 + 0.1, 0, 0), w.at(op.s1 + 0.1, 0, 0.8), w.at(op.s0 - 0.1, 0, 0.8)].map((p) => [p[0], p[2]]) : null;
      if (linen && randA() < 0.35 && hangs(w, openTop + archRise - 0.3, hung)) {
        const c = new THREE.Color(linen);
        const ya = openTop + archRise + 0.3;
        protrusions.push({ wall: w.i, kind: 'awning', y0: ya - 0.6, ring: hung });
        // short and steep, so the shop mouth under it still shows from above
        quad(w.at(op.s0 - 0.1, ya, 0.02), w.at(op.s1 + 0.1, ya, 0.02), w.at(op.s1 + 0.1, ya - 0.6, 0.8), w.at(op.s0 - 0.1, ya - 0.6, 0.8), UP, c, 0, MAT.cloth, clothUv(op.s1 - op.s0 + 0.2, lot.seed));
        quad(w.at(op.s0 - 0.1, ya - 0.6, 0.8), w.at(op.s1 + 0.1, ya - 0.6, 0.8), w.at(op.s1 + 0.1, ya - 0.84, 0.82), w.at(op.s0 - 0.1, ya - 0.84, 0.82), w.out, c, 0, MAT.cloth, clothUv(op.s1 - op.s0 + 0.2, lot.seed, 1));
        ink(w.at(op.s0 - 0.1, ya - 0.6, 0.8), w.at(op.s1 + 0.1, ya - 0.6, 0.8), 'side');
        for (const sx of [op.s0 - 0.1, op.s1 + 0.1]) ink(w.at(sx, ya, 0.02), w.at(sx, ya - 0.6, 0.8), 'fine');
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
      quad(w.at(0, yS), w.at(w.len, yS), w.at(w.len, yS, 0.1), w.at(0, yS, 0.1), [0, -1, 0], course.clone().multiplyScalar(0.8), 1);
      rect(w, 0, w.len, yS - 0.16, yS, courseShadow, LIFT * 0.5, 1);            // the shadow the course casts on the wall
      ink(w.at(0, yS + 0.2, 0.11), w.at(w.len, yS + 0.2, 0.11), detail ? 'fine' : 'ridge');
      ink(w.at(0, yS - 0.01, 0.11), w.at(w.len, yS - 0.01, 0.11), 'ridge');
      features.push('course');
    } else {
      rect(w, 0, w.len, upperFrom, bandY, wallCol === baseCol ? baseCol : wallCol);
    }
    eaveBand(w);
    // near: a crack or two from the wall's own edges (its corners, the eave)
    if (detail && w.len > 3) for (const [s, y, d] of [[0, eaveY - 0.8 - randC() * (eaveY - groundY) * 0.6, -0.3], [w.len, eaveY - 0.8 - randC() * (eaveY - groundY) * 0.6, Math.PI + 0.3], [w.len * randC(), eaveY - 0.1, -Math.PI / 2]])
      if (randC() < DETAIL.rome.crack) for (const [p, q] of crackLines(randC, s, y, d, 1.6)) if (q[0] > 0 && q[0] < w.len) ink(w.at(p[0], p[1], 0.02), w.at(q[0], q[1], 0.02), 'hair');

    if (tall) {
      // the plaster above the string course is emitted last: near, its windows and balcony door are cut out of it
      const holes = [];
      const yS = groundY + FLOOR_H + 0.05;
      // a timber balcony on some insulae: slab, rail, two brackets, the door behind it. Step 8: on a shop street most
      // insulae carry one, and a long front a second on another floor (the look target's front block has two); those
      // extra draws come from their own stream, so every other choice of the house stays as it was.
      const skip = [];
      const balcony = (k, f, bw0, D = 0.95) => balconyOn(w, holes, skip, k, f, bw0, D);
      if (type === 'insula' && w.len >= 4.5) {
        const randB = seeded((((lot.seed ?? 1) >>> 0) ^ 0xba1c0) >>> 0);
        const first = rand() < (lot.shops ? 0.5 : 0.34);
        const extra = lot.shops && randB() < 0.6;
        const bays = clamp(Math.floor(w.len / WINDOW_BAY), 1, 6);
        let k = 0, f = 1;
        // step 10: a house the plan marks (lot.balcony 'big', the hero's left-hand street wall) carries one big timber
        // balcony across its middle bays instead of the drawn ones, as the look target's front block does; the draws for
        // the others are still taken, so nothing else of the house changes
        const big = lot.balcony === 'big';
        if (big) balcony(Math.floor((bays - 1) / 2), floors >= 4 ? 2 : 1, Math.min(5.0, w.len - 1.2), 1.3);
        if (first || extra) {
          const R = first ? rand : randB;
          k = Math.floor(R() * bays); f = floors >= 4 && R() < 0.4 ? 2 : 1;
          const bw = 2.2 + R() * 1.2;
          if (!big) balcony(k, f, bw);
        }
        // a second, on a long front of three floors or more, two bays off and a floor up or down
        if ((first || extra) && lot.shops && floors >= 3 && bays >= 4 && randB() < 0.65) {
          const k2 = (k + 2 + Math.floor(randB() * (bays - 3))) % bays, f2 = f === 1 ? 2 : 1;
          const bw = 2.0 + randB() * 0.8;
          if (!big && Math.abs(k2 - k) >= 2) balcony(k2, f2, bw);
        }
      }
      windows(w, 24, skip, holes);
      if (floors >= 2) holedRect(w, 0, w.len, yS, bandY, plaster, detail ? holes : []);
    } else if (type === 'domus') {
      // one or two small high windows; the wall stays blank
      if (floors >= 2) for (const f of w.len > 8 ? [0.25, 0.75] : [0.3]) pane(w, w.len * f - 0.28, w.len * f + 0.28, eaveY - 2.0, eaveY - 1.35, window_);
    } else if (floors >= 2) {
      const k = clamp(Math.floor(w.len / 2.6), 1, 6);
      for (let j = 0; j < k; j++) pane(w, (w.len / k) * (j + 0.5) - 0.14, (w.len / k) * (j + 0.5) + 0.14, eaveY - 1.75, eaveY - 0.9, window_);
    }
  };

  // Step 13: near, where each wall's fittings begin in the piece lists and the ink (SIDE marks, street-scene.js): the ring
  // leaves out those of a wall that faces away from the eye (the house itself hides them). A wall whose outward normal
  // disagrees with the ring's winding (a concave lot) is marked 0, kept from every side.
  let wind = 0;
  for (let i = 0; i < n; i++) { const a = poly[i], b = poly[(i + 1) % n]; wind += a[0] * b[1] - b[0] * a[1]; }
  const sides = detail ? [] : null;
  const mark = (w, a, b) => {
    if (!sides) return;
    let ox = w ? w.out[0] : 0, oz = w ? w.out[2] : 0;
    if (w) {
      const ex = (b[1] - a[1]) * Math.sign(wind), ez = -(b[0] - a[0]) * Math.sign(wind);   // outward by the winding (+z south, x east)
      if (ex * ox + ez * oz <= 0) { ox = 0; oz = 0; }
    }
    sides.push(pieces.box.length, pieces.amphora.length, pieces.dolium.length, pieces.bowl.length, edges.length, ox, oz, a ? a[0] : 0, a ? a[1] : 0);
  };
  // Step 13: a house marked for the big balcony (lot.balcony 'big') whose plan names another wall for it as well
  // (lot.balcony_at, a point: the wall nearest it, not the street wall) carries it there too, on the floor over a lower
  // neighbour, and that wall's windows dressed as a front's: the hero's left front block shows the camera its broad end
  // wall over the court, where the look target's front block has its big balcony.
  let sideBig = -1;
  if (lot.balcony === 'big' && lot.balcony_at && type === 'insula') {
    let best = Infinity;
    for (let i = 0; i < n; i++) {
      if (i === street) continue;
      const a = poly[i], b = poly[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (L < 5) continue;
      const d = Math.hypot((a[0] + b[0]) / 2 - lot.balcony_at[0], (a[1] + b[1]) / 2 - lot.balcony_at[1]);
      if (d < best) { best = d; sideBig = i; }
    }
  }
  const sideBalcony = (w, holes, skip, below) => {
    const bays = clamp(Math.floor(w.len / WINDOW_BAY), 1, 6);
    const f = Math.min(floors - 1, Math.max(below + 1, floors >= 4 ? 2 : 1));
    if (f >= 1 && f > below) balconyOn(w, holes, skip, Math.floor((bays - 1) / 2), f, Math.min(5.0, w.len - 1.2), 1.3);
  };
  for (let i = 0; i < n; i++) {
    const w = wallOf(i);
    wallCtx = w;   // look/wash: every face in this wall's plane takes its ends from the whole wall
    mark(w.len < 0.05 ? null : w, poly[i], poly[(i + 1) % n]);
    if (w.len < 0.05) continue;
    // Party walls are built too: a neighbour may be lower, or a yard. They carry no ink and no detail.
    if (shared.has(i)) {
      // near, over a lower neighbour (lot.lower: edge -> the neighbours' floors) the upper floors show: windows, eave shadow
      const nf = lot.lower?.[i];
      if (nf === undefined || !(nf < floors) || type === 'warehouse' || !detail) { rect(w, 0, w.len, y0, eaveY, wallCol, 0, 0); continue; }
      const yN = groundY + nf * FLOOR_H;
      rect(w, 0, w.len, y0, yN, wallCol, 0, 0);
      eaveBand(w);
      const holes = [], skip = [];
      if (i === sideBig) sideBalcony(w, holes, skip, nf);
      if (w.len >= 3 && type !== 'domus') windows(w, 20, skip, holes, Math.max(1, nf), i !== sideBig);
      if (holes.length) holedRect(w, 0, w.len, yN, eaveY - BAND, wallCol, holes);
      else rect(w, 0, w.len, yN, eaveY - BAND, wallCol);
      ink(w.at(0, yN + 0.02, 0.02), w.at(w.len, yN + 0.02, 0.02), 'ridge');     // where the neighbour's roof meets it
      continue;
    }
    if (i === street && w.len > 2.2 && !lot.monument) { streetWall(w); continue; }
    eaveBand(w);
    const holes = [];
    const windowsBefore = windowCount;
    // No blank walls towards the eye: every exposed wall of a house people live in has its windows, the
    // side and back walls from the ground floor up where the house is tall enough for a lit ground floor.
    const skipS = [];
    if (i === sideBig) sideBalcony(w, holes, skipS, 0);
    if (type === 'insula' && w.len >= 3) windows(w, 10, skipS, holes, 1, i !== sideBig);
    else if (type === 'shop' && w.len >= 3 && floors >= 2) windows(w, 4, null, holes, 1, true);
    else if (type === 'domus' && w.len >= 5 && floors >= 2 && w.len < 40) windows(w, clamp(Math.floor(w.len / 4), 2, 5), null, holes, 1, true);
    if (detail && holes.length) { rect(w, 0, w.len, y0, groundY + FLOOR_H, wallCol); holedRect(w, 0, w.len, groundY + FLOOR_H, eaveY - BAND, wallCol, holes); }
    else rect(w, 0, w.len, y0, eaveY - BAND, wallCol);
    if (type === 'insula') { /* windows done */ }
    else if (lot.monument && w.len >= 6) {
      // a public building: tall arched windows in one or two rows, a pier between each, the arch inked near
      const k = clamp(Math.floor(w.len / 5.5), 1, 60), rows = eaveY - groundY > 13 ? [0.32, 0.68] : [0.5];
      for (const r of rows) {
        const yb = groundY + (eaveY - BAND - groundY) * r - 1.8, yt = yb + 3.4;
        for (let j = 0; j < k; j++) {
          const mid = (w.len / k) * (j + 0.5);
          rect(w, mid - 0.9, mid + 0.9, yb, yt, dark, LIFT, w.sh, MAT.opening);
          if (detail) for (const [p, q] of [[[mid - 0.9, yb], [mid - 0.9, yt]], [[mid + 0.9, yb], [mid + 0.9, yt]], [[mid - 0.9, yt], [mid, yt + 0.5]], [[mid, yt + 0.5], [mid + 0.9, yt]]]) ink(w.at(p[0], p[1], LIFT + 0.01), w.at(q[0], q[1], LIFT + 0.01), 'frame');
          else tri(w.at(mid - 0.9, yt, LIFT), w.at(mid + 0.9, yt, LIFT), w.at(mid, yt + 0.6, LIFT), w.out, dark, 1, MAT.opening);
        }
      }
    } else if (type === 'warehouse' && w.len >= 5) {
      const k = clamp(Math.floor(w.len / 3.2), 1, 4);
      for (let j = 0; j < k; j++) pane(w, (w.len / k) * (j + 0.5) - 0.14, (w.len / k) * (j + 0.5) + 0.14, eaveY - 1.75, eaveY - 0.9, window_);
    } else if (windowCount === windowsBefore && w.len >= 3) {
      // No blank cream planes (step 6): a wall that got no windows (a low house, a court house's outer wall) has small
      // high windows, one every few metres, and a long one a door with its pen frame.
      const k = clamp(Math.floor(w.len / 3.6), 1, 8);
      const top = eaveY - BAND - 0.25;
      for (let j = 0; j < k; j++) {
        const mid = (w.len / k) * (j + 0.5);
        if (w.len >= 7 && Math.abs(mid - w.len / 2) < 1.2) continue;
        pane(w, mid - 0.26, mid + 0.26, top - 0.62, top, window_);
        if (detail) for (const [p, q] of [[[mid - 0.26, top - 0.62], [mid + 0.26, top - 0.62]], [[mid - 0.26, top], [mid + 0.26, top]]]) ink(w.at(p[0], p[1], LIFT + 0.01), w.at(q[0], q[1], LIFT + 0.01), 'fine');
      }
      if (w.len >= 7) {
        const dh = Math.min(2.1, top - 0.8 - groundY);
        if (dh > 1.6) {
          rect(w, w.len / 2 - 0.55, w.len / 2 + 0.55, groundY, groundY + dh, dark, LIFT, w.sh, MAT.opening);
          if (detail) {
            const c = [w.at(w.len / 2 - 0.55, groundY, LIFT + 0.01), w.at(w.len / 2 - 0.55, groundY + dh, LIFT + 0.01), w.at(w.len / 2 + 0.55, groundY + dh, LIFT + 0.01), w.at(w.len / 2 + 0.55, groundY, LIFT + 0.01)];
            for (let q = 0; q < 3; q++) ink(c[q], c[q + 1], 'frame');
          }
        }
      }
    }
  }
  wallCtx = null;

  mark(null, null, null);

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
  let P = (u, v, y) => [u * eu[0] + v * ev[0], y, u * eu[1] + v * ev[1]];
  let W = ub - ua, D = vb - va;

  // What every edge of the lot is to the roof: the street edge, an edge along the street's direction (the
  // back), or a side. `exp`: false on a party wall, else the ink class of a roof edge over it.
  const tight = new Set(lot.tight ?? []);            // an edge with a neighbour closer than the overhang
  const pins = new Set(lot.pins ?? []), NONE = new Set();   // a corner where the roof may not stand out: a neighbour is there
  const info = poly.map((a, i) => {
    const b = poly[(i + 1) % n];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const par = Math.abs(((b[0] - a[0]) * eu[0] + (b[1] - a[1]) * eu[1]) / l);
    return { low: shared.has(i) && lot.lower?.[i] < floors, exp: shared.has(i) ? false : i === street ? 'eave' : 'side', kind: i === street ? 'street' : par > 0.7 ? 'back' : 'side', tight: tight.has(i), len: l };
  });
  // A lot of four corners carries the frame exactly: (u, v) is stretched over it corner to corner, so a roof
  // built in the frame (a ring round a court, a terrace) ends on the lot's own walls and not on its rectangle.
  // A lot of five corners, one of whose edges is a stub (under 1.2 m), counts as four: the stub's far corner
  // is dropped when that changes the lot least.
  const elen = (i) => Math.hypot(poly[(i + 1) % n][0] - poly[i][0], poly[(i + 1) % n][1] - poly[i][1]);
  let qv = n === 4 ? [0, 1, 2, 3] : null;          // the lot's corners that make the four
  if (n === 5) {
    const stubs = [0, 1, 2, 3, 4].filter((i) => elen(i) < 1.2);
    if (stubs.length === 1) {
      const sI = stubs[0];
      const triArea = (j) => {       // the sliver lost by dropping corner j
        const a = poly[(j + 4) % 5], b = poly[j], c = poly[(j + 1) % 5];
        return Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / 2;
      };
      const drop = triArea(sI) <= triArea((sI + 1) % 5) ? sI : (sI + 1) % 5;
      if (triArea(drop) < 0.6) qv = [0, 1, 2, 3, 4].filter((j) => j !== drop);
    }
  }
  const Q = qv ? qv.map((j) => poly[j]) : null;
  // the lot edge a side of the four stands for: the longest edge between its two corners
  const qEdge = qv ? qv.map((j, k) => {
    const to = qv[(k + 1) % 4];
    let best = j, bl = -1;
    for (let i = j; i !== to; i = (i + 1) % n) if (elen(i) > bl) { bl = elen(i); best = i; }
    return best;
  }) : null;
  const turn = (i) => {
    const a = Q[(i + 3) % 4], b = Q[i], c = Q[(i + 1) % 4];
    return (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
  };
  const square4 = (i) => {      // a corner within 12 degrees of a right angle
    const a = Q[(i + 3) % 4], b = Q[i], c = Q[(i + 1) % 4];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) * Math.hypot(c[0] - b[0], c[1] - b[1]) || 1;
    return Math.abs(((b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1])) / l) < 0.21;
  };
  const qStreet = qEdge ? qEdge.indexOf(street) : -1;
  const quadLot = !!Q && qStreet >= 0 && [0, 1, 2, 3].every((i) => turn(i) * turn(0) > 1e-6 && square4(i));
  let EX = { ua: false, ub: false, va: info[street].exp, vb: false };
  if (quadLot) {
    const c = [0, 1, 2, 3].map((k) => Q[(qStreet + k) % 4]);
    const len = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
    W = (len(c[0], c[1]) + len(c[3], c[2])) / 2; D = (len(c[0], c[3]) + len(c[1], c[2])) / 2;
    ua = 0; ub = W; va = 0; vb = D;
    P = (u, v, y) => {
      const s = u / W, t = v / D;
      return [(1 - s) * (1 - t) * c[0][0] + s * (1 - t) * c[1][0] + s * t * c[2][0] + (1 - s) * t * c[3][0], y,
        (1 - s) * (1 - t) * c[0][1] + s * (1 - t) * c[1][1] + s * t * c[2][1] + (1 - s) * t * c[3][1]];
    };
    // a side with a neighbour closer than the overhang, or with a pinned corner, carries no overhang (and so no eave)
    const e = (k) => {
      const q = (qStreet + k) % 4, i = qEdge[q];
      if (info[i].tight || pins.has(qv[q]) || pins.has(qv[(q + 1) % 4])) return false;
      return info[i].exp;
    };
    EX = { va: e(0), ub: e(1), vb: e(2), ua: e(3) };
  }
  const ov = (e) => (e ? OVERHANG : 0);
  const hintOf = { ua: [-eu[0], 0, -eu[1]], ub: [eu[0], 0, eu[1]], va: [-ev[0], 0, -ev[1]], vb: [ev[0], 0, ev[1]] };

  /**
   * A pitched roof that fits `ring` (roof-plan.js): slopes rise from the eaves the mode picks, the walls under
   * the other edges rise to meet them. Modes: gable (eaves on the street and the back), hip (and on the
   * exposed sides), lean (the street only), cross (the sides: a gable end to the street).
   * @param {number[][]} ring [x, z] @param {Array<{exp, kind, tight}>} inf per edge of the ring @param {number} y eaves
   */
  const roofOn = (ring0, inf0, y, mode) => {
    // a corner standing twice in the ring (an edge without length) is one corner: the roof plan gets the ring without it,
    // and the edge's facts and the pins move with the corners that stay
    const { ring, inf, at } = dedupeCorners(ring0, inf0);
    const pinned = ring0 === poly ? (at ? new Set([...pins].map(at)) : pins) : NONE;
    const has = (kind) => inf.some((e) => e.kind === kind);
    if (mode === 'cross' && inf.filter((e) => e.kind === 'side').length < 2) mode = 'gable';
    if (mode === 'gable' && !has('back')) mode = inf.some((e) => e.kind === 'side' && e.exp) ? 'hip' : 'lean';
    // a wide gable end that shows (not against a neighbour) is a tall blank triangle of plaster from the roofs: hip it
    if (mode === 'gable' || mode === 'cross') {
      const wide = ring.some((p, i) => {
        const e = inf[i], q = ring[(i + 1) % ring.length];
        const end = mode === 'cross' ? e.kind !== 'side' : e.kind === 'side';
        return end && Math.hypot(q[0] - p[0], q[1] - p[1]) > (mode === 'cross' ? 7 : 5.5);   // over a lower neighbour a party-wall gable shows too
      });
      if (wide) mode = 'hip';
    }
    const isEave = (e) => (mode === 'cross' ? e.kind === 'side'
      : e.kind === 'street' || (mode !== 'lean' && e.kind === 'back') || (mode === 'hip' && e.kind === 'side' && (!!e.exp || e.len > 8)));
    // corners of the ring, and the party walls (edges without an overhang) that meet at each convex one
    const rn = ring.length;
    const sgn = Math.sign(ring.reduce((s, p, i) => s + p[0] * ring[(i + 1) % rn][1] - ring[(i + 1) % rn][0] * p[1], 0)) || 1;
    const flat = (i) => {
      const a = ring[i], b = ring[(i + 1) % rn], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return l >= 0.05 && (!inf[i].exp || inf[i].tight) ? { a, n: [-(b[1] - a[1]) / l * sgn, (b[0] - a[0]) / l * sgn] } : null;
    };
    const convexAt = (j) => {
      const a = ring[(j + rn - 1) % rn], b = ring[j], c = ring[(j + 1) % rn];
      return ((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0])) * sgn > -1e-9;
    };
    const cornerAt = (p) => ring.findIndex((q) => Math.abs(q[0] - p[0]) < 1e-3 && Math.abs(q[1] - p[1]) < 1e-3);
    // a lot with a reflex corner is roofed in convex parts cut along the corner's bisector, the valley (roof-plan.js)
    for (const part of splitConvex(ring, { valley: true })) {
      const pe = part.src.map((k) => (k < 0 ? { eave: false, over: 0, exp: false, cut: true }
        : { eave: isEave(inf[k]), over: !inf[k].exp || inf[k].tight ? PARTY_OVER : (isEave(inf[k]) ? OVERHANG : VERGE) * overK(lot.seed, k), exp: inf[k].exp, low: inf[k].low }));
      if (!pe.some((e) => e.eave)) {
        // a part with no eave of its own (the inner arm of an L): its longest edge that is not a cut carries one
        let best = -1, bl = 0;
        part.pts.forEach((a, i) => {
          const b = part.pts[(i + 1) % part.pts.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
          if (!pe[i].cut && l > bl) { bl = l; best = i; }
        });
        if (best < 0) best = 0;
        pe[best].eave = true;
        pe[best].over = pe[best].exp && !(part.src[best] >= 0 && inf[part.src[best]].tight) ? OVERHANG * overK(lot.seed, part.src[best]) : 0;
      }
      // a corner of the part that is a corner of the lot: pinned as the lot's, and bounded by the lot's party walls there
      // even where the part has no edge along them (the cut of an L that ends on a corner)
      const pinSet = new Set(), walls = [];
      part.pts.forEach((p, i) => {
        const j = cornerAt(p);
        if (j < 0) return;
        if (pinned.has(j)) pinSet.add(i);
        if (!convexAt(j)) return;
        for (const e of [(j + rn - 1) % rn, j]) {
          const w = flat(e);
          if (w && !part.src.includes(e)) walls.push({ ...w, edge: part.pts.length });   // labelled as a cut: no line, no tiles
        }
      });
      pe.push({ eave: false, over: 0, exp: false, cut: true });
      const plan = roofFaces(part.pts, pe, pinSet.size ? pinSet : null, walls);
      const lone = plan.eaves.length === 1;
      const k = lone ? Math.min(pitch * 0.85, 2.4 / Math.max(plan.maxD, 0.1)) : Math.min(pitch, MAX_RISE / Math.max(plan.maxD, 0.1));
      const up = (p) => [p.x, y + k * p.d, p.z];
      plan.faces.forEach((f, fi) => {
        const t = fi % 2 ? tileB : tileA;
        const m = f.ring.length;
        const top = f.ring.reduce((b, p) => (p.d > b.d ? p : b), f.ring[0]);
        const inner = up(top);
        const mine = (lab) => lab[0] === 'P' && f.group.includes(+lab.slice(1));
        // the tile rows are laid from the middle of the slope's longest piece of eave (roofFaces leaves no corner twice
        // in the ring; an edge without length gives no direction and is never taken)
        const base = slopeBase(f, part.pts, mine, up, y);
        const fr = slopeFrame(base[0], base[1], inner);
        const span = Math.max(top.d, 0.1);
        const colourAt = (p) => t.eave.clone().lerp(t.ridge, clamp(p.d / span, 0, 1));
        const v3 = f.ring.map(up), cs = f.ring.map(colourAt), uvs = v3.map((p) => fr.uv(p));
        // round 4: near, its long level edges (the eave, the ridge) in pieces that can dip and rise, both slopes of a ridge at the
        // same points, and the slope laid in triangles from its middle
        const fine = !detail ? null : f.ring.flatMap((p, i) => {
          const q = f.ring[(i + 1) % m], at = (t) => ({ x: p.x + (q.x - p.x) * t, z: p.z + (q.z - p.z) * t, d: p.d + (q.d - p.d) * t });
          return [p, ...(Math.abs(p.d - q.d) * k < 0.05 ? sagShares(Math.hypot(q.x - p.x, q.z - p.z)).map(at) : [])];
        });
        if (fine && fine.length > m) {
          const mid = f.ring.reduce((s, p) => ({ x: s.x + p.x / m, z: s.z + p.z / m, d: s.d + p.d / m }), { x: 0, z: 0, d: 0 });
          const V = fine.map(up), C = fine.map(colourAt), U = V.map((p) => fr.uv(p)), v0 = up(mid), c0 = colourAt(mid), u0 = fr.uv(v0);
          for (let i = 0; i < V.length; i++) { const j = (i + 1) % V.length; tri(v0, V[i], V[j], UP, [c0, C[i], C[j]], 0, MAT.roof, [u0, U[i], U[j]]); }
        } else for (let i = 1; i < m - 1; i++) tri(v3[0], v3[i], v3[i + 1], UP, [cs[0], cs[i], cs[i + 1]], 0, MAT.roof, [uvs[0], uvs[i], uvs[i + 1]]);
        for (let i = 0; i < m; i++) {
          const p = f.ring[i], q = f.ring[(i + 1) % m], a = v3[i], b = v3[(i + 1) % m];
          if (Math.hypot(q.x - p.x, q.z - p.z) < 0.02) continue;
          if (p.label[0] === 'P') {
            const e = pe[+p.label.slice(1)];
            if (!e.exp) {
              // along a party wall or a cut: no tile ends. Near, a gable over a party wall still gets its pen line:
              // the neighbour hides it where it is taller, and where it is lower the gable no longer shows as a
              // pale wedge with no edge between two roofs (step 5)
              // look2/roofs: near, an eave over a lower neighbour (lot.lower) shows too, and ended in a bare cut edge
              if (detail && !e.cut && mine(p.label) && e.low) eaveEdge(a, b, inner, 'side', t);
              if (detail && !e.cut && !mine(p.label) && !e.eave && Math.abs(a[1] - b[1]) > 0.3) ink(a, b, 'ridge');
              continue;
            }
            if (mine(p.label)) eaveEdge(a, b, inner, e.exp, t);
            else if (!e.eave) {                                    // the verge of a gable end
              covers(a, b);
              if (detail) {
                // the pen runs along the outer foot of the cover run, not through it (it would show in dashes)
                const mx = (a[0] + b[0]) / 2 - inner[0], mz = (a[2] + b[2]) / 2 - inner[2];
                let ox = b[2] - a[2], oz = -(b[0] - a[0]);
                const ol = Math.hypot(ox, oz) || 1;
                if (ox * mx + oz * mz < 0) { ox = -ox; oz = -oz; }
                const d = (COVER_R * 1.5) / ol;
                ink([a[0] + ox * d, a[1] - 0.03, a[2] + oz * d], [b[0] + ox * d, b[1] - 0.03, b[2] + oz * d], 'side');
              } else ink(a, b, 'side');
            }
          } else if (+p.label.slice(1) > f.edge) {
            const level = Math.abs(a[1] - b[1]) < 0.05;            // a ridge; else a hip
            const lift = detail && level ? RIDGE_R * 0.8 : 0;
            if (!detail) ink([a[0], a[1] + lift, a[2]], [b[0], b[1] + lift, b[2]], 'ridge');   // look2/roofs: near, the covers carry their own two pen lines (roof-look.js); a ruled one along their crown read as a model's edge
            covers(a, b, level ? RIDGE_R : COVER_R);
          }
        }
      });
      // the walls under the edges that are not eaves rise to the roof
      part.pts.forEach((a, i) => {
        if (pe[i].eave) return;
        const b = part.pts[(i + 1) % part.pts.length];
        const prof = wallProfile(part.pts, i, plan);
        const out = [(b[1] - a[1]), 0, -(b[0] - a[0])];          // outward of a counter-clockwise ring
        // a cut between two convex parts of one roof is no wall: where the part beside it is lower it is the step
        // between two slopes, in the shade under the tiles, not a pale sliver of plaster on the roof (step 5)
        const face = pe[i].cut ? stepCol : wallCol;
        for (let j = 0; j < prof.length - 1; j++) {
          const p = prof[j], q = prof[j + 1];
          // from a little under the eave line: the band under it stops short of the roof (eaveBand)
          const pa = [a[0] + (b[0] - a[0]) * p.t, y - 0.06, a[1] + (b[1] - a[1]) * p.t], pb = [a[0] + (b[0] - a[0]) * q.t, y - 0.06, a[1] + (b[1] - a[1]) * q.t];
          if (p.d > 1e-4 || q.d > 1e-4) {
            tri(pa, pb, [pa[0], y + k * p.d, pa[2]], out, face, 0);
            tri(pb, [pb[0], y + k * q.d, pb[2]], [pa[0], y + k * p.d, pa[2]], out, face, 0);
          }
        }
      });
    }
  };

  // A column. Far: a square post (8 triangles). Near (Bart 12-22: "where are the rounded pillars?"): a round shaft of
  // eight faces, so the wash shades it round, on a square plinth and under a square capital, as the look target's
  // Tuscan columns round a court; the pen draws the plinth and the capital, and the shaft's two outer edges as seen
  // across the court.
  const box = (u, v, yb, yt, h, colour, inked, lid = true) => {
    const c = [[-h, -h], [h, -h], [h, h], [-h, h]];
    for (let i = 0; i < 4; i++) {
      const [p, q] = [c[i], c[(i + 1) % 4]];
      const out = sub(P(u + (p[0] + q[0]) / 2, v + (p[1] + q[1]) / 2, 0), P(u, v, 0));
      quad(P(u + p[0], v + p[1], yb), P(u + q[0], v + q[1], yb), P(u + q[0], v + q[1], yt), P(u + p[0], v + p[1], yt), out, colour, 0.25);
      if (inked) ink(P(u + p[0], v + p[1], lid ? yt : yb), P(u + q[0], v + q[1], lid ? yt : yb), 'fine');   // a plinth's top, a capital's foot (its top would show through the tiles)
    }
    if (lid) quad(P(u - h, v - h, yt), P(u - h, v + h, yt), P(u + h, v + h, yt), P(u + h, v - h, yt), UP, colour, 0.25);
  };
  const column = (u, v, yb, yt, s, colour) => {
    if (!detail) { box(u, v, yb, yt, s / 2, colour, false); return; }
    const r = s / 2, plinth = 0.22, cap = 0.24, N = 8;
    box(u, v, yb, yb + plinth, r * 1.35, colour, true);
    box(u, v, yt - cap, yt, r * 1.4, colour, true, false);
    quad(P(u - r * 1.4, v - r * 1.4, yt), P(u - r * 1.4, v + r * 1.4, yt), P(u + r * 1.4, v + r * 1.4, yt), P(u + r * 1.4, v - r * 1.4, yt), UP, colour, 0.25);   // its top, now past the eave
    const y0 = yb + plinth, y1 = yt - cap;
    for (let i = 0; i < N; i++) {
      const a0 = ((i + 0.5) / N) * Math.PI * 2, a1 = ((i + 1.5) / N) * Math.PI * 2, am = (a0 + a1) / 2;
      const p = [Math.cos(a0) * r, Math.sin(a0) * r], q = [Math.cos(a1) * r, Math.sin(a1) * r];
      const out = sub(P(u + Math.cos(am), v + Math.sin(am), 0), P(u, v, 0));
      quad(P(u + p[0], v + p[1], y0), P(u + q[0], v + q[1], y0), P(u + q[0], v + q[1], y1), P(u + p[0], v + p[1], y1), out, colour, 0.25);
    }
    // the shaft's outline: the pen takes its two sides across v, as the house is seen from its street
    ink(P(u, v - r * 1.02, y0), P(u, v - r * 1.02, y1), 'fine');
    ink(P(u, v + r * 1.02, y0), P(u, v + r * 1.02, y1), 'fine');
  };
  // A garden bush or small tree: a placement of a drawn plant (foliage.js), near or far.
  const shrub = (u, v, r, h) => {
    const tree = h > r * 3.2;
    rand(); rand();   // two draws the old outline took: the house's later choices stay as they were
    // one of a few, turned its own way
    const rb = seeded(Math.floor(Math.abs(u) * 977 + Math.abs(v) * 131 + r * 7919) + 17);
    const a = rb() * 6.283, w = tree ? h : 2 * r, o = P(u, v, groundY - 0.05);
    place(pieces[tree ? 'smallTree' : rb() < 0.5 ? 'bushA' : 'bushB'], o, [Math.cos(a) * w, 0, Math.sin(a) * w], [0, h, 0], [-Math.sin(a) * w, 0, Math.cos(a) * w], { r: 1, g: 1, b: 1 });
  };

  // A roof that is a ring round an open court: slopes out to the eaves and in to the opening.
  // hole: the opening (rectangle inside R). porch: which sides carry a walk behind columns, pd deep.
  const ring = (R, ex, hole, porch, pd, o) => {
    const Wl = { ua: hole.ua - (porch.ua ? pd : 0), ub: hole.ub + (porch.ub ? pd : 0), va: hole.va - (porch.va ? pd : 0), vb: hole.vb + (porch.vb ? pd : 0) };
    const M = {
      ua: porch.ua ? Wl.ua : (R.ua + hole.ua) / 2, ub: porch.ub ? Wl.ub : (R.ub + hole.ub) / 2,
      va: porch.va ? Wl.va : (R.va + hole.va) / 2, vb: porch.vb ? Wl.vb : (R.vb + hole.vb) / 2,
    };
    // the inner eave: just over the column line (Bart 12-22, the colonnade should show as in the target; 0.25 m past it
    // hid the columns from every side but the far one)
    const ein = (o.colSize ?? 0.42) * 0.7 + 0.02;   // just over the capitals (1.4 x the shaft), which showed past it as white specks
    const E = { ua: hole.ua + ein, ub: hole.ub - ein, va: hole.va + ein, vb: hole.vb - ein };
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
      if (!detail) ink(cM[i], cM[j], 'ridge');
      eaveEdge(A, B, cM[i], e, i % 2 ? tileB : tileA);
      eaveEdge(cE[j], cE[i], cM[i], 'side', i % 2 ? tileA : tileB);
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
          column(ch[i][0] + (ch[j][0] - ch[i][0]) * t, ch[i][1] + (ch[j][1] - ch[i][1]) * t, groundY, yE - 0.04, o.colSize, stone);   // stops under the tiles: its top showed through them as a pale speck
        }
      }
    }
    // floor: the walk, then the garden or the basin in the opening
    quad(P(Wl.ua, Wl.va, groundY + 0.04), P(Wl.ub, Wl.va, groundY + 0.04), P(Wl.ub, Wl.vb, groundY + 0.04), P(Wl.ua, Wl.vb, groundY + 0.04), UP, o.floor, 0.35);
    const g = o.inset;
    if (o.fill && o.garden) {
      // step 7: a garden, not a lawn: the wash paints gravel paths crossing at a basin, beds of mixed greens edged in
      // low box (MAT.garden, ruv in metres from the bed's middle)
      const mu = (hole.ua + hole.ub) / 2, mv = (hole.va + hole.vb) / 2;
      const c = [[hole.ua + g, hole.va + g], [hole.ub - g, hole.va + g], [hole.ub - g, hole.vb - g], [hole.ua + g, hole.vb - g]];
      // round 4: no two laid out alike: the crossing of its paths off the middle, or one path down it
      const gu = (hole.ub - hole.ua) * 0.34 * (roomAt[0] - 0.5) + (ridgeWay < 0.2 ? 60 : 0), gv = (hole.vb - hole.va) * 0.34 * (roomAt[1] - 0.5) + (ridgeWay > 0.8 ? 60 : 0);   // (look6: never without any: a bare bed read as a green sheet)
      const pts = c.map(([u, v]) => P(u, v, groundY + 0.1)), uv = c.map(([u, v]) => [u - mu - gu, v - mv - gv]);
      tri(pts[0], pts[1], pts[2], UP, o.fill, 0.15, MAT.garden, [uv[0], uv[1], uv[2]]);
      tri(pts[0], pts[2], pts[3], UP, o.fill, 0.15, MAT.garden, [uv[0], uv[2], uv[3]]);
    } else if (o.fill) quad(P(hole.ua + g, hole.va + g, groundY + 0.1), P(hole.ub - g, hole.va + g, groundY + 0.1), P(hole.ub - g, hole.vb - g, groundY + 0.1), P(hole.ua + g, hole.vb - g, groundY + 0.1), UP, o.fill, 0.15);
    if (o.shrubs) {
      rand();   // the draw their colour took
      const hw = hole.ub - hole.ua, hd = hole.vb - hole.va;
      for (let c = 0; c < o.shrubs; c++) {
        // the first is a small tree that shows over the roofs, the rest are bushes
        const r = Math.min(0.9 + rand() * 0.6, Math.min(hw, hd) * 0.4);
        // (a plan court's tree and the bigger bushes stand over its near roof, so the garden reads from the street views)
        // (Bart 12-22: the colonnade should show, so the bushes stay low, knee to shoulder, and only the tree stands up)
        const h = c === 0 ? (eaveY - groundY) * (0.85 + rand() * 0.4) * (o.tall ? 1.7 : 1) : clamp(r * (1.0 + 0.6 * rand()), 0.6, 1.6);
        // a few down the middle; a garden of many is set out over the whole bed
        const wide = o.shrubs > 4;
        // the tree in the middle of the garden, clear of the colonnades
        const ru = rand();
        const su = hole.ua + hw * (c === 0 ? 0.42 + 0.16 * ru : wide ? 0.12 + 0.76 * ru : 0.3 + 0.4 * ru);
        const sv = hole.va + hd * (c === 0 ? (wide ? (rand(), 0.5) : 0.5) : wide ? 0.12 + 0.76 * rand() : 0.28 + 0.44 * (o.shrubs > 1 ? c / (o.shrubs - 1) : 0.5));
        if (detail || c < 2) shrub(su, sv, r, h);        // far, the tree and one bush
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
    // (a big lot merged by the plan for its court gets deeper wings, a column every 2.4 m all round and a garden)
    const small = Math.min(R.ub - R.ua, R.vb - R.va);
    const big = lot.court === 'peristyle' && small >= 16;
    const r = big ? clamp(small * 0.16, 3.0, 3.8) : lot.court === 'peristyle' ? clamp(small * 0.3, 2.2, 4.2) : clamp(small * 0.28, 2.4, 4.2);   // step 8: deeper wings on a narrow plan court, so its near roof is broad and the garden shows past it
    const pd = clamp(r - 1.3, 1.0, big ? 2.3 : 1.9);
    const holeArea = Math.max(0, (R.ub - R.ua - 2 * r) * (R.vb - R.va - 2 * r));
    ring(R, ex, { ua: R.ua + r, ub: R.ub - r, va: R.va + r, vb: R.vb - r }, { ua: true, ub: true, va: true, vb: true }, pd,
      { wall: inner, walk: plaster.clone().multiplyScalar(0.78), floor: paving, fill: new THREE.Color(GARDEN_DEEP), garden: true, inset: 0.35,
        shrubs: big ? clamp(Math.round(3 + holeArea / 22), 4, 10) : lot.court === 'peristyle' ? clamp(Math.round(2 + holeArea / 22), 4, 7) : 4, spacing: big ? 2.4 : 2.6,
        maxGaps: big ? 9 : lot.court === 'peristyle' ? 12 : 4, colSize: big ? 0.56 : 0.5, tall: lot.court === 'peristyle' });   // step 8: a plan court keeps its colonnade dense on a long side
    features.push('peristyle');
  };

  const whole = { ua, ub, va, vb };
  const corner = info.some((e) => e.kind === 'side' && e.exp);
  // A court (and a terrace) is laid out in the lot's own frame, which only a lot of four corners carries.
  // Any other lot gets a plain roof that fits it.
  const square = quadLot && m.area >= 0.8 * W * D;

  if (type === 'domus') {
    const small = Math.min(W, D);
    if (lot.court === 'peristyle' && square && small >= 8) peristyle(whole, EX);   // set by the plan
    else if (small < 7.5 || !square) {
      roofOn(poly, info, eaveY, lot.roof === 'lean' && D <= 10 ? 'lean' : corner && lot.roof === 'hip' ? 'hip' : 'gable');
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
    let roofRing = poly, roofInfo = info, w = W;
    // now and then one end of an insula is a flat terrace behind its parapet
    if (type === 'insula' && W >= 9.5 && rand() < 0.14 && square) {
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
      const R = left ? { ua: cut, ub, va, vb } : { ua, ub: cut, va, vb };
      const ex = left ? { ...EX, ua: 'side' } : { ...EX, ub: 'side' };
      const xz = (u, v) => { const p = P(u, v, 0); return [p[0], p[2]]; };
      roofRing = [xz(R.ua, R.va), xz(R.ub, R.va), xz(R.ub, R.vb), xz(R.ua, R.vb)];
      roofInfo = [{ exp: ex.va, kind: 'street' }, { exp: ex.ub, kind: 'side' }, { exp: ex.vb, kind: 'back' }, { exp: ex.ua, kind: 'side' }];
      w = R.ub - R.ua;
      features.push('terrace');
    }
    const mode = lot.roof === 'lean' && D <= 10 && !features.includes('terrace') ? 'lean'
      : type === 'warehouse' ? (w >= D ? 'gable' : 'cross')
        : lot.roof === 'hip' && corner ? 'hip'
          : lot.roof === 'hip' && D > w * 1.3 && rand() < 0.5 ? 'cross'   // gable end to the street
            : plainLot && ridgeWay < 0.24 && w <= 7.5 && D >= w * 0.8 ? 'cross'   // round 4: a narrow house now and then turns its gable to the street
              : plainLot && ridgeWay > 0.78 ? 'hip' : 'gable';
    roofOn(roofRing, roofInfo, eaveY, mode);
    // a room built up over the middle of the house, its walls standing out of the main roof
    const RW = ub - ua - 3, RD = vb - va - 3;
    if (quadLot && plainLot && (type === 'insula' || type === 'shop') && !features.includes('terrace') && !lot.balcony && roomOn < 0.24 && RW >= 3.4 && RD >= 3.4) {
      const rw = clamp(RW * (0.4 + 0.4 * roomAt[0]), 3.2, 5.6), rd = clamp(RD * (0.4 + 0.4 * roomAt[1]), 3.2, 5);
      const u0 = ua + 1.5 + (RW - rw) * roomAt[2], v0 = va + 1.5 + (RD - rd) * roomAt[3];
      const yT = eaveY + Math.min(MAX_RISE, (pitch * Math.min(ub - ua, vb - va)) / 2) + 0.7 + 0.6 * roomAt[4];
      const q = [P(u0, v0, 0), P(u0 + rw, v0, 0), P(u0 + rw, v0 + rd, 0), P(u0, v0 + rd, 0)].map((p) => [p[0], p[2]]), mx = (q[0][0] + q[2][0]) / 2, mz = (q[0][1] + q[2][1]) / 2;
      const roomInfo = q.map((a, i) => {
        const b = q[(i + 1) % 4], len = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / len, dz = (b[1] - a[1]) / len;
        let nx = dz, nz = -dx;
        if ((mx - a[0]) * nx + (mz - a[1]) * nz > 0) { nx = -nx; nz = -nz; }
        const rwall = { i: -1, len, out: [nx, 0, nz], dir: [dx, 0, dz], sh: 0, at: (s, y, o = 0) => [a[0] + dx * s + nx * o, y, a[1] + dz * s + nz * o] };
        wallCtx = rwall;
        rect(rwall, 0, len, eaveY - 0.1, yT - 0.05, plaster);
        if (len > 1.6) for (const t of len > 4.6 ? [0.3, 0.72] : [0.35 + 0.3 * roomAt[(i + 1) % 5]]) {
          const s = len * t, y1 = yT - 0.42, y0b = y1 - 0.72;
          pane(rwall, s - 0.3, s + 0.3, y0b, y1, window_);
          if (detail) { const c = [rwall.at(s - 0.3, y0b, 0.05), rwall.at(s + 0.3, y0b, 0.05), rwall.at(s + 0.3, y1, 0.05), rwall.at(s - 0.3, y1, 0.05)]; for (let j = 0; j < 4; j++) ink(c[j], c[(j + 1) % 4], 'fine'); }
        }
        wallCtx = null;
        ink([a[0], eaveY + 0.3, a[1]], [a[0], yT - 0.1, a[1]], 'corner');
        return { exp: 'side', kind: i === 0 ? 'street' : i === 2 ? 'back' : 'side', tight: false, len };
      });
      roofOn(q, roomInfo, yT, roomAt[4] < 0.4 ? 'hip' : roomAt[4] < 0.6 ? 'lean' : 'gable');
      features.push('room');
    }
  }

  // Ink on the block corners: where two exposed walls meet. Eaves and ridges came with the roofs.
  // Where an exposed wall meets a party wall the pen still marks the joint: the target outlines every house of a row.
  for (let i = 0; i < n; i++) {
    const sa = shared.has(i), sb = shared.has((i + n - 1) % n);
    if ((sa && sb) || ((sa || sb) && !detail)) continue;          // far, only the block corners
    const a = poly[i];
    edges.push([a[0], groundY, a[1], a[0], eaveY - BAND, a[1], sa || sb ? 'side' : 'corner', 0]);   // stops under the eave, so it never pokes through the roof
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
      sides,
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
      protrusions,
    };
  }
}
