import * as THREE from 'three';
import { insideRings, nearLines } from './near.js';
import { buildHouse, seeded, lotMetrics, SKIRT, clampFeet, FLOOR_H } from './house-kit.js';
import { detailUniforms } from './detail-marks.js';
import { createCityUniforms, createWashMaterial, RUV_Q, TILE_W } from './wash-material.js';
import { createInkMesh, buildInkGeometry } from './ink-lines.js';
import { FADE_S, Switch, clock, frameEnd, nowUniform } from './lod-fade.js';
import { createTreeMeshes } from './trees.js';
import { buildTombsSteps } from './tombs.js';
import { buildGreat } from './circus.js';
import { PLANT_SEEDS, plantList, makePlant, treeSpecies, extraSpecies, growPlants, plantPending, CROWN_REACH, DRAWN_REACH, slimFor } from './plants.js';
import { createLeafMaterial } from './leaf-material.js';
import { INK_WEIGHTS, PAPER_WASH } from './palette.js';
import { createPiecePool, place, RECORD } from './pieces/geometry.js';
import { eaveUnitGeometry, imbrexGeometry, antefixGeometry } from './pieces/roofs.js';
import { boxGeometry } from './pieces/facades.js';
import { buildFarRoofsSteps, FAR_REACH } from './far-roofs.js';
import { geometryData, geometryFrom, inkTogether } from './town-data.js';
import { planField } from './plan-field.js';
import { cityIndex, wallClearance, hangCheck, mapLocal, jutRoom, besideOf, roofReach } from './no-overlap.js';
import { styleOf } from './styles.js';
import { GROUPS, sortSides, seenSides, groupSeen, edgeSides } from './house-sides.js';
import { buildVernacular } from './vernacular.js';
import { buildMonument } from './monuments.js';
import { streetDataSteps, streetMesh, STREET_FADE } from './street-mesh.js';
import { shoreDataSteps, shoreMesh } from './shore-mesh.js';
import { bendBuilding, jitterLot, variedPortico } from './hand.js';

// The generated district as a three.js group: every house of the plan in one far mesh (detail 0), and a
// NEAR RING round the eye in which the same houses are rebuilt in detail 1 (recessed windows) and dressed
// with the instanced kit: eave units, cover tiles, antefixes, and the box that shutters, sills and
// balconies are made of. A house is drawn by exactly one of the two: the far mesh and its ink skip the
// houses flagged in a one-row texture (uNearFlags), so there is no overlap and nothing to sort.

/** Houses within this many metres of the ring's focus are built in detail. */
/**
 * Where a click on a town lands: the plan's start view (the start street with its landmark in frame, Rome: the Colosseum),
 * else its hero camera, else its older view. views.hero stays as it is for the review loop's shots (docs/city-plans.md).
 * @param {{views?: Object<string, Object>, view?: Object}|null|undefined} data a plan.json
 */
export const startView = (data) => data?.views?.start || data?.views?.hero || data?.view || null;

export const NEAR_RADIUS = 100;
/** Houses within this many metres of the EYE (and not behind it) get their eave units too. */
export const EAVE_RADIUS = 56;   // round 4: was 72; beyond it a tile end is three pixels wide
/** The ring is refilled when its focus has moved this far. */
export const NEAR_STEP = 40;
/** ... and once the view has stood still this long (seconds), when it is off by more than this (metres): a town looked otherwise by the
 *  way one had flown in (Constantinople's stoa with or without its roof lines; Mac, check 52). */
const NEAR_REST_S = 0.6, NEAR_REST_M = 3;
/** A house that has its eave units keeps them this much further out (metres), or they came and went at every refill. */
const EAVE_KEEP = 24;
/** The focus lies at most this far in front of the eye, on the ground. */
export const NEAR_AHEAD = 70;
const CACHE_MAX = 600;
/** The far houses are cut into square tiles this wide; a tile outside the view is not submitted. */
export const TILE_M = 300;
/** The roofs beyond the plan (far-roofs.js) are cut into tiles this wide. */
export const FAR_TILE_M = 800;
/** The rows round the Circus (plan.json quarter) in tiles this wide, set off so that the Forum sees all it does in one of them. */
const QUARTER_TILE_M = 600, QUARTER_AT = [1250, 990];
/** And from low over the ground (the Forum) only as far as this: behind the first rows on the slope the rest is hidden. */
const QUARTER_LOW_M = 480;
/** From this height on one looks over a town wall, and sees that ground: Baghdad's ring lay bare left and right of its gate from 64 m up.
 *  Over the plan's own ground: by the Circus, in its valley, that is some 18 m more. */
const OVER_WALLS_M = 34;
/** Roofs beyond the plan closer than this to it are drawn only from high up (step 11). */
export const RING_EDGE_M = 170;
/** The streets close by (street-mesh.js) go between these heights of the eye, metres: the map's own paving carries on. */
const STREETS_TOP = [100, 150];
/** From high up, more ring tiles than this showing are drawn as one mesh instead (step 9), without what is turned away (round 52). */
export const RING_MERGE = 3;
/** The rows that are there for plan.json `dense` alone are drawn along the ground only within this of a tile's middle. */
const DENSE_M = 620;
/** ... and from over the walls, where one sees between them. */
const DENSE_HIGH_M = 2600;
/** A tree of 15 m closer to the eye than this (metres) is drawn in full, within TREE_MID with fewer, bigger clumps, beyond as
 *  a sketch; a taller tree keeps its level further out, as it stands as big in the picture. One set by hand is never a sketch. */
export const TREE_NEAR = 65;
export const TREE_MID = 120;
/** ... and past this as a speck, a third of the sketch (foliage.js level 3): some forty pixels tall. */
const TREE_SPECK = (species) => (species === 'palm' ? 720 : 420);   // (a palm is all crown and stem: with fewer fronds it is a stick)
/** ... of the trees sown by plant.py this near: they stand by the hundred, and those further off are small in the picture. */
const SOWN_MID = 85;
export { PLANT_SEEDS };
/** With the near ring on (a view along the ground), trees more than this far behind the eye are not submitted. */
export const TREE_BEHIND = 40;
/** A tree sown in a yard has so many metres to the nearest house, and is drawn no narrower than this share of its own width. */
const YARD_ROOM = 3.4, SLIM_LEAST = 0.6;
/** ... and, past TREE_NEAR, those further to the side than this (the cosine: 75 degrees). The ring refills on a turn of about
 *  33 degrees, so a view up to 80 degrees wide never sees one missing. */
const TREE_CONE = 0.26;
/** ... and so are trees further than this from the eye: a few pixels each, hundreds of them. */
export const TREE_FAR = 650;
/** ... and past this many metres only one tree in three (but every tree set by hand). */
export const TREE_THIN = 400;
/** In a view from high up: past this many metres from the eye one tree in two that is not set by hand stands, a little bigger, and no
 *  shrub of a court is drawn; counted again once the eye has moved HIGH_STEP. */
export const HIGH_THIN = 620;
/** ... and the bushes of the courts, a few pixels each, no further than this. */
const HIGH_SHRUBS = 400;
const HIGH_STEP = 120;
/** Which trees stand, and how fully drawn, is asked again once the eye has moved this far along the ground (and a tenth of its height), or
 *  turned ten degrees: a tree at a time as one walks. With the ring's 40 m a whole wood changed at once, and those off to the side stayed out. */
const TREE_STEP = 6, TREE_TURN = Math.cos((10 * Math.PI) / 180);
/** Something drawn one way stays so this much past the distance where it would change. */
const KEEP = 1.07;
/** An eye that has moved further than this in one frame has jumped: there is nothing to blend with. */
const JUMP_M = 150;
/** The back houses in the yards show from high up where the eye looks down on them by more than this slope (24 degrees). */
const BACK_FLAT = 0.45;

/** Step 13: the near ring's fittings and its ink are sorted again for what faces the eye once it has moved this far (m). */
export const FACE_STEP = 6;
/** ... a wall's fittings are left out when the eye stands more than this behind the wall's plane (metres, plus FACE_STEP). */
const FACE_MARGIN = 0.5;
/** ... and the far houses (and their ink) further than this behind the eye at a refill are not submitted (metres). */
/**
 * How many metres behind the eye the cone of the houses drawn (houseCull, 55 degrees to either side) has to start for the
 * picture's lower corners to lie in it: none in a view along the ground, more and more as it looks down.
 * @param {number} up the eye over the ground, metres  @param {number} pitch radians, 0 straight down
 * @param {number} tanHalf of half the vertical field of view  @param {number} aspect width over height
 */
export const seenBehind = (up, pitch, tanHalf, aspect) => {
  const low = pitch - Math.atan(tanHalf);
  return low > 1.2 ? 0 : Math.max(0, (up / Math.cos(low)) * tanHalf * aspect / 1.4 - up * Math.tan(low));
};
export const HOUSE_BEHIND = 60;

/** Bytes per vertex of the packed house mesh. */
export const VERTEX_BYTES = 12 + 4 + 4 + 4 + 4 + 4;

const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);

/**
 * Merge built houses into one packed, unindexed geometry: positions as floats, normals and colours as
 * bytes, roof coordinates as 16-bit 1/64 m, and (with `ids`) the house index per vertex.
 * @param {Array} houses results of buildHouse
 * @param {number[]|null} ids house index for each entry of `houses`, or null for no `hid` attribute
 */
/**
 * The parts of a hall's footprint (lng/lat ring): the footprint itself when it is small, not convex or not four to
 * eight corners; else one wing per side between it and the footprint shrunk to SHRINK about its middle, and that
 * middle as the core. lift: floors the wings stand lower than the core, so its walls rise clear of their ridges.
 * @returns {Array<{polygon:number[][], shared:number[], core?:boolean, lift?:number}>}
 */
export function hallParts(polygon, local, SHRINK = 0.56) {
  let ring = polygon;
  const f = ring[0], l = ring[ring.length - 1];
  if (f[0] === l[0] && f[1] === l[1]) ring = ring.slice(0, -1);
  const n = ring.length, m = ring.map(local);
  const whole = [{ polygon, shared: [] }];
  if (n < 4 || n > 8) return whole;
  let sign = 0;
  for (let i = 0; i < n; i++) {
    const a = m[i], b = m[(i + 1) % n], c = m[(i + 2) % n];
    const t = Math.sign((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]));
    if (t && sign && t !== sign) return whole;
    sign = sign || t;
  }
  const cm = m.reduce((s, p) => [s[0] + p[0] / n, s[1] + p[1] / n], [0, 0]);
  // the depth across: the nearest side to the middle, twice
  let near = Infinity, far = 0;
  for (let i = 0; i < n; i++) {
    const a = m[i], b = m[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const d = Math.abs((b[0] - a[0]) * (cm[1] - a[1]) - (b[1] - a[1]) * (cm[0] - a[0])) / L;
    near = Math.min(near, d); far = Math.max(far, d);
  }
  if (near < 20) return whole;
  const c = ring.reduce((s, p) => [s[0] + p[0] / n, s[1] + p[1] / n], [0, 0]);
  const inner = ring.map((p) => [c[0] + (p[0] - c[0]) * SHRINK, c[1] + (p[1] - c[1]) * SHRINK]);
  const wings = ring.map((p, i) => ({ polygon: [p, ring[(i + 1) % n], inner[(i + 1) % n], inner[i]], shared: [1, 3] }));
  // a wing at most (1 - SHRINK) x far deep; pitched both ways it rises up to PITCH_MAX x half that over its eaves
  const rise = 0.41 * ((1 - SHRINK) * far) / 2;
  return [{ polygon: inner, shared: [], core: true, lift: Math.max(1, Math.ceil(rise / 3.2)) }, ...wings].map((p) => ({ ...p, lift: p.lift ?? Math.max(1, Math.ceil(rise / 3.2)) }));
}

/**
 * A house's vertex values as the graphics card gets them, in whole numbers, four bytes to a corner each: a Mac's Metal takes nothing
 * that does not come in fours, and the browser wrote every such array anew in the frame that first drew it (ANGLE,
 * VertexArrayMtl.mm convertVertexBuffer), a stop on the way down into Paris. So the normal goes with the material, the colour with the shade.
 */
const packedOf = (h) => {
  const c = h.triangles * 3, turned = new Int8Array(c * 4), washed = new Uint8Array(c * 4), ruv = new Int16Array(c * 2);
  for (let i = 0; i < c; i++) {
    for (let k = 0; k < 3; k++) {
      turned[i * 4 + k] = Math.round(h.normals[i * 3 + k] * 127);
      washed[i * 4 + k] = Math.round(clamp01(h.colors[i * 3 + k]) * 255);
    }
    turned[i * 4 + 3] = h.mats[i];
    washed[i * 4 + 3] = Math.round(clamp01(h.shades[i]) * 255);
  }
  for (let i = 0; i < c * 2; i++) ruv[i] = Math.max(-32767, Math.min(32767, Math.round(h.ruvs[i] * RUV_Q)));
  return { turned, washed, ruv };
};

export function packHouses(houses, ids = null) {
  let n = 0;
  for (const h of houses) n += h.triangles * 3;
  const position = new Float32Array(n * 3), height = new Float32Array(n);
  const turned = new Int8Array(n * 4), washed = new Uint8Array(n * 4), ruv = new Int16Array(n * 2);
  const hid = ids ? new Float32Array(n) : null;
  let v = 0;
  houses.forEach((h, k) => {
    const c = h.triangles * 3, q = h.packed ?? packedOf(h);
    position.set(h.positions, v * 3);
    height.set(h.heights, v);
    turned.set(q.turned, v * 4);
    washed.set(q.washed, v * 4);
    ruv.set(q.ruv, v * 2);
    if (hid) hid.fill(ids[k], v, v + c);
    v += c;
  });
  const g = new THREE.BufferGeometry(), nm = new THREE.InterleavedBuffer(turned, 4), cs = new THREE.InterleavedBuffer(washed, 4);
  g.setAttribute('position', new THREE.BufferAttribute(position, 3));
  g.setAttribute('normal', new THREE.InterleavedBufferAttribute(nm, 3, 0, true));
  g.setAttribute('color', new THREE.InterleavedBufferAttribute(cs, 3, 0, true));
  g.setAttribute('height', new THREE.BufferAttribute(height, 1));
  g.setAttribute('shade', new THREE.InterleavedBufferAttribute(cs, 1, 3, true));
  g.setAttribute('mat', new THREE.InterleavedBufferAttribute(nm, 1, 3));
  g.setAttribute('ruv', new THREE.BufferAttribute(ruv, 2));
  if (hid) g.setAttribute('hid', new THREE.BufferAttribute(hid, 1));
  g.userData.triangles = n / 3;
  return g;
}

/**
 * Round 4: a tile of only a few triangles costs a whole draw call: it goes in with the tile nearest to it.
 * @param {Map<string, Array>} m tile key -> what stands in it; changed in place
 * @param {(item: any) => number} size triangles of an item  @param {number} least triangles a tile must have to stand alone
 */
const foldSmall = (m, size, least) => {
  const at = (key) => key.replace('edge-', '').split(',').map(Number), edge = (key) => key.startsWith('edge-');
  for (const [key, list] of [...m].sort((a, b) => a[1].length - b[1].length)) {
    if (list.reduce((n, x) => n + size(x), 0) >= least) continue;
    const [x, z] = at(key);
    let best = null, bd = 2.5;
    for (const k of m.keys()) { if (k === key || edge(k) !== edge(key)) continue; const [u, v] = at(k), d = Math.hypot(u - x, v - z); if (d < bd) { bd = d; best = k; } }
    if (!best) continue;
    m.get(best).push(...list);
    m.delete(key);
  }
};

/** Things in n heaps of about the same weight, the heaviest given out first; in each heap they keep their order. */
export const shareOut = (list, n, weight) => {
  const heaps = Array.from({ length: n }, () => ({ sum: 0, items: [] }));
  for (const [k, x] of [...list.entries()].sort((a, b) => weight(b[1]) - weight(a[1]) || a[0] - b[0])) {
    const h = heaps.reduce((a, b) => (b.sum < a.sum ? b : a));
    h.sum += weight(x); h.items.push([k, x]);
  }
  return heaps.map((h) => h.items.sort((a, b) => a[0] - b[0]).map(([, x]) => x));
};

/**
 * The triangles of corners from..to whose drawn side the eye can see from anywhere within `step` metres of where it is, into `out`
 * from `n` on. Returns how many corners `out` holds then. (Walls and roofs of the far blocks are wound anyhow: their normal tells.)
 * @param {THREE.BufferAttribute} P where the corners lie @param {THREE.Vector3} eye
 */
export function facing(P, from, to, eye, step, out, n = 0) {
  const inter = P.isInterleavedBufferAttribute, a = P.array, w = inter ? P.data.stride : P.itemSize, o = inter ? P.offset : 0;
  for (let v = from; v < to; v += 3) {
    const i = v * w + o, j = i + w, k = j + w, x = a[i], y = a[i + 1], z = a[i + 2];
    const ax = a[j] - x, ay = a[j + 1] - y, az = a[j + 2] - z, bx = a[k] - x, by = a[k + 1] - y, bz = a[k + 2] - z;
    const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
    if (nx * (eye.x - x) + ny * (eye.y - y) + nz * (eye.z - z) > -step * Math.sqrt(nx * nx + ny * ny + nz * nz)) { out[n] = v; out[n + 1] = v + 1; out[n + 2] = v + 2; n += 3; }
  }
  return n;
}

/** The far tiles as one geometry, in their order (cull), copied as they are packed. */
const joined = (list) => {
  const g = new THREE.BufferGeometry(), whole = new Map();   // the first tile's array -> all of them in one: two values in one array stay one buffer
  for (const [name, a] of Object.entries(list[0].attributes)) {
    if (!whole.has(a.array)) {
      const out = new a.array.constructor(list.reduce((n, t) => n + t.getAttribute(name).array.length, 0));
      let i = 0;
      for (const t of list) { const b = t.getAttribute(name).array; out.set(b, i); i += b.length; }
      whole.set(a.array, a.isInterleavedBufferAttribute ? new THREE.InterleavedBuffer(out, a.data.stride) : out);
    }
    const all = whole.get(a.array);
    g.setAttribute(name, a.isInterleavedBufferAttribute ? new THREE.InterleavedBufferAttribute(all, a.itemSize, a.offset, a.normalized) : new THREE.BufferAttribute(all, a.itemSize, a.normalized));
  }
  g.userData.triangles = list.reduce((n, t) => n + t.userData.triangles, 0);
  // three.js wants a sphere to sort by, and measured every corner of the whole edge of the town for it in the frame it first
  // showed (20 ms, at zoom 17.2 on the way into Rome): the tiles have theirs
  if (list.every((t) => t.boundingSphere)) g.boundingSphere = list.reduce((s, t) => s.union(t.boundingSphere), list[0].boundingSphere.clone());
  return g;
};

const inkOf = (houses) => {
  let n = 0;
  for (const h of houses) n += h.segs ? h.segs.length / 7 : h.edges.length;
  const out = new Float32Array(n * 7);
  let i = 0;
  for (const h of houses) {
    if (h.segs) { out.set(h.segs, i); i += h.segs.length; continue; }
    for (const e of h.edges) {
      out[i++] = e[0]; out[i++] = e[1]; out[i++] = e[2]; out[i++] = e[3]; out[i++] = e[4]; out[i++] = e[5];
      out[i++] = (INK_WEIGHTS[e[6]] ?? 0.5) + 4 * (e[7] ?? 0) + (h.landmark ? 16 : 0);   // e[7]: which of its ends run on into the next piece of the same line (ink-lines.js)
    }
  }
  return out;
};

/**
 * A near house as it is kept, and handed over by the worker that builds it (town-worker.js): its pen lines as inkOf writes them
 * and its fittings as flat arrays, instead of some hundreds of little arrays a house, and its vertices ready packed: packing a
 * whole ring as it came into view took 25 ms of one frame.
 */
export function slimHouse(h) {
  const { positions, heights, triangles, windows, shutters, landmark } = h;
  return { positions, heights, packed: packedOf(h), triangles, windows, shutters, landmark, balcony: h.features.includes('balcony'),
    sides: h.sides ? Float64Array.from(h.sides) : null, segs: inkOf([h]), pieces: Object.fromEntries(Object.entries(h.pieces).map(([k, l]) => [k, Float64Array.from(l)])) };
}

/**
 * Step 10: where nothing may be sown: within `bank` metres of the water (a river's area polygons, and its lines for a
 * stream too narrow to have one).
 * @param {{features: Array}} water GeoJSON (kind 'area' polygons, kind 'river' lines)
 * @param {(p: number[]) => number[]} local lng/lat -> local metres [x, z]
 * @param {number[]} box [x0, z0, x1, z1] local metres: only water in here is looked at
 * @returns {((x: number, z: number) => boolean)|null}
 */
export function waterKeepOut(water, local, box, bank = 22) {
  const rings = [], segs = [];
  const inBox = (p) => p[0] > box[0] - 500 && p[0] < box[2] + 500 && p[1] > box[1] - 500 && p[1] < box[3] + 500;
  for (const f of water?.features ?? []) {
    const g = f.geometry;
    if (!g) continue;
    const kind = f.properties?.kind;
    const polys = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
    const lines = g.type === 'LineString' ? [g.coordinates] : g.type === 'MultiLineString' ? g.coordinates : [];
    if (kind === 'area') for (const poly of polys) for (const r of poly) { const lr = r.map(local); if (lr.some(inBox)) rings.push(lr); }
    for (const line of kind === 'river' ? lines : []) { const ll = line.map(local); if (ll.some(inBox)) for (let i = 1; i < ll.length; i++) segs.push([ll[i - 1], ll[i], bank + 8]); }
  }
  for (const r of rings) for (let i = 0; i < r.length; i++) segs.push([r[i], r[(i + 1) % r.length], bank]);
  if (!segs.length) return null;
  const near = nearLines(segs), inside = insideRings(rings);
  return (x, z) => near(x, z) || inside(x, z);
}

/** Whether a local point lies in a GeoJSON polygon's outer rings. */
export function inRings(geometry, local) {
  const rings = (geometry.type === 'MultiPolygon' ? geometry.coordinates : [geometry.coordinates]).map((p) => insideRings([p[0].map(local)]));
  return (x, z) => rings.some((r) => r(x, z));
}

/** Floats per SIDE mark of a near house (house-kit.js sides): box, amphora, dolium, bowl and edge counts, outward x z, a point x z. */
const SIDE = 9;
/** What the houses closest to the eye have more than the rest of the ring. */
// (the ridge tiles, 'imbrex', lie on the whole ring's roofs: listed here they went and came again with the eave tiles; Mac, check 53)
const EAVE_POOLS = new Set(['eave', 'antefix']);
const SIDE_POOLS = ['box', 'amphora', 'dolium', 'bowl'];

/**
 * Step 13: the parts of a near house that face the eye standing at `eye` (local metres), give or take `slack` metres of
 * walking: the fittings and ink of a wall the eye stands well behind are left out (the house hides them), and an eave
 * unit whose slope faces away and whose open end points away too (it lies behind the ridge).
 * @param {{pieces:Object, sides:number[]|null, edges:Array}} h a built house (detail 1)
 * @param {number[]} eye [x, y, z]
 * @returns {{pieces:Object, edges:Array}}
 */
export function facingParts(h, eye, slack = FACE_STEP) {
  const S = h.sides;
  const out = { ...h.pieces };
  let edges = h.edges, segs = h.segs;
  if (S && S.length) {
    const keep = [];   // per mark: kept or not
    for (let m = 0; m < S.length; m += SIDE) {
      const ox = S[m + 5], oz = S[m + 6];
      keep.push(!(ox || oz) || (eye[0] - S[m + 7]) * ox + (eye[2] - S[m + 8]) * oz > -(FACE_MARGIN + slack));
    }
    if (keep.some((k) => !k)) {
      const cut = (list, j, len) => {
        const res = [];
        // before the first mark: kept
        res.push(list.slice(0, S[j]));
        for (let m = 0, k = 0; m < S.length; m += SIDE, k++) {
          const a = S[m + j], b = m + SIDE < S.length ? S[m + SIDE + j] : len;
          if (keep[k]) res.push(list.slice(a, b));
        }
        return res;
      };
            for (const [j, name] of SIDE_POOLS.entries()) {
        const list = h.pieces[name];
        if (!list?.length) continue;
        const parts = cut(list, j, list.length);
        const flat = new Array(parts.reduce((n, p) => n + p.length, 0));
        let i = 0;
        for (const p of parts) for (const v of p) flat[i++] = v;
        out[name] = flat;
      }
      if (segs) {   // slimHouse: seven numbers a line
        const parts = [segs.subarray(0, S[4] * 7)];
        for (let m = 0, k = 0; m < S.length; m += SIDE, k++) if (keep[k]) parts.push(segs.subarray(S[m + 4] * 7, m + SIDE < S.length ? S[m + SIDE + 4] * 7 : segs.length));
        segs = new Float32Array(parts.reduce((n, p) => n + p.length, 0));
        let i = 0;
        for (const p of parts) { segs.set(p, i); i += p.length; }
      } else edges = cut(h.edges, 4, h.edges.length).flat();
    }
  }
  const ev = h.pieces.eave;
  if (ev?.length) {
    const kept = [];
    for (let k = 0; k < ev.length; k += 19) {
      // record: x axis 0-2, y (out of the roof) 4-6, z (down the slope, out over the eave) 8-10, origin 12-14
      const dx = eye[0] - ev[k + 12], dy = eye[1] - ev[k + 13], dz = eye[2] - ev[k + 14];
      const nh = Math.hypot(ev[k + 4], ev[k + 6]), zh = Math.hypot(ev[k + 8], ev[k + 10]);
      const above = dx * ev[k + 4] + dy * ev[k + 5] + dz * ev[k + 6] + slack * nh;
      const front = dx * ev[k + 8] + dz * ev[k + 10] + slack * zh;
      // the two end units of an eave always stay: they can show past the verge or the hip at its corner (the next unit along
      // the same eave stands one tile further, its x axis the same)
      const same = (q) => q >= 0 && q < ev.length && ev[q] === ev[k] && ev[q + 2] === ev[k + 2]
        && Math.abs(Math.hypot(ev[q + 12] - ev[k + 12], ev[q + 13] - ev[k + 13], ev[q + 14] - ev[k + 14]) - TILE_W) < 0.02;
      const end = !same(k - 19) || !same(k + 19);
      if (above > -0.3 || front > -0.3 || end) for (let j = 0; j < 19; j++) kept.push(ev[k + j]);
    }
    out.eave = kept;
  }
  return { pieces: out, edges, ...(segs ? { segs } : {}) };
}

/** Metres between the points along a house's outline where its ground is read (feet in buildStreetScene). */
const FOOT_STEP_M = 4;
/**
 * Points along a closed outline in lng/lat, its corners and enough between them that none is more than `step` metres
 * from the next.
 * @param {number[][]} poly [lng, lat] corners
 * @param {number} kx metres per degree of longitude
 * @param {number} ky metres per degree of latitude
 * @param {number} step metres
 * @returns {number[][]}
 */
export function outlinePoints(poly, kx, ky, step) {
  const out = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    const k = Math.max(1, Math.ceil(Math.hypot((b[0] - a[0]) * kx, (b[1] - a[1]) * ky) / step));
    for (let j = 0; j < k; j++) out.push([a[0] + ((b[0] - a[0]) * j) / k, a[1] + ((b[1] - a[1]) * j) / k]);
  }
  return out;
}

/**
 * Build the district from a city plan (public/map-cities/<city>/plan.json).
 *
 * The group is in local metres around `data.origin` (x east, y up, z south), with y = 0 at the ground
 * of the origin. Place it with modelMatrix([origin.lng, origin.lat], userData.baseElevation).
 * Each frame set userData.uniforms (wash-material.js) and call userData.updateNear with the eye.
 *
 * @param {{origin:[number,number], lots:Array, wall_shade?:Object, trees?:Array}} data
 * @param {(lng:number, lat:number) => number} groundAt metres of elevation
 * @param {{uniforms?: ReturnType<typeof createCityUniforms>, kit?: ReturnType<typeof import('./kit.js').loadKit>}} [opts] uniforms to share with
 *   other things drawn in the same look; groundFar(lng, lat): ground height or null beyond the plan, for the roofs that carry on
 *   to the horizon (none without it); kit: the Roman kit (kit.js). Until it is in, shops stand empty and the trees are the built ones
 *   lowAt(lng, lat): the lowest the map may drape the ground there from coarser tiles (dem-sampler.js low), or null;
 *   with it the walls reach on down to it where the terrain is drawn in depth (lot.deep)
 *   plants: the drawn plants made ahead (plants.js loadPlants), so none is grown here; plantsPending(): true while more of
 *   them are still to come into opts.plants (the steps then yield 'wait' at the plants)
 *   keep: an object the steps lay their results in (town-work.js, in a worker): the lots, the far houses, the roofs beyond the
 *   plan, the trees' places, the streets and the shore as plain arrays; made: such an object, from which the scene is set up
 *   without working them out again; the scene is the same
 *   great(k): has a chunk of the Circus and the palaces worked out elsewhere (circus.js ask);
 *   near(list, done): has near houses built elsewhere (a worker): [[lot, eaves], ...], done(lot, eaves, slimHouse) for each;
 *   false when it cannot, and they are built here
 * @returns {THREE.Group} userData: {uniforms, stats(), baseElevation, origin, updateNear(), prepareNear(), local(), dispose()}
 */
export function buildStreetScene(data, groundAt = () => 0, opts = {}) {
  const steps = buildStreetSceneSteps(data, groundAt, opts);
  let r = steps.next();
  while (!r.done) r = steps.next();
  return r.value;
}

/** A scene's own metres round its origin (x east, z south). */
export function planLocal([lng0, lat0]) {
  const kx = 111320 * Math.cos((lat0 * Math.PI) / 180), ky = 110574;
  return { kx, ky, local: ([lng, lat]) => [(lng - lng0) * kx, -(lat - lat0) * ky] };
}

/**
 * Step 15 (Bart 12-21: "theres a big lag when zooming in", "can you please make it smooth when zooming in?"): the same
 * build in small steps. It yields after each piece of work (a house, a tile, a district of the roofs beyond the plan;
 * 'wait' while it waits for opts.plants),
 * so a caller can spread it over many frames with a time budget, or before the houses rise at all; buildStreetScene
 * runs it through at once. The scene is the same either way.
 * @returns {Generator<undefined, THREE.Group>}
 */
export function* buildStreetSceneSteps(data, groundAt = () => 0, opts = {}) {
  const [lng0, lat0] = data.origin;
  const { kx, ky, local } = planLocal(data.origin);
  const base = groundAt(lng0, lat0);
  // another town than Rome: its houses come from its style profile (styles.js), its monuments are lists of parts in the plan
  const style = styleOf(data.style);
  // share: this worker's part of the town (town-work.js SHARES): [k, n] of its house tiles, 'ground' its streets and banks, 'rest' all
  // but its houses, 'stand' all but both
  const share = opts.share ?? null, paving = style ? style.ground ?? {} : null;
  /** The streets and the water's banks close by, as arrays. */
  const groundSteps = function* () {
    const at = (x, z) => groundAt(lng0 + x / kx, lat0 - z / ky) - base;
    const streets = yield* streetDataSteps(data, local, at, paving, opts.water ?? null);
    yield;
    return { streets, shore: style && opts.water ? yield* shoreDataSteps(data, opts.water, local, at, style, opts.ships ?? []) : null };
  };
  if (share === 'ground') { Object.assign(opts.keep, yield* groundSteps()); return null; }
  const monuments = (data.landmarks ?? []).filter((l) => l.parts?.length && l.polygon?.length >= 3)
    .map((l, k) => ({ id: `P${k + 1}`, monument: l, hall: true, polygon: l.polygon, floors: Math.max(1, Math.round((l.height_m || 10) / FLOOR_H)), seed: 104729 + k * 31 }));

  // The plan's public buildings drawn with build: 'hall' (baths, temple halls) are raised as lots of their own: stone
  // walls with arched windows under a tiled roof, standing on the lowest ground of their corners.
  // Step 9: a big convex hall (every side 20 m or more across its middle) is split into a ring of wings round a taller
  // middle hall, each wing pitched across its own depth and mitred into the next at the corners (the joins are party
  // walls), the middle as tall as the whole hall stood before and the wings lower, under its eaves: one hipped roof
  // 100 m across read as a plain box from the mid view.
  const halls = (data.landmarks ?? []).filter((l) => l.build === 'hall' && l.polygon?.length >= 4).flatMap((l, k) => {
    const floors = Math.max(2, Math.round((l.height_m * 0.72) / 3.2));
    const one = { type: 'warehouse', monument: true, roof: 'hip', shops: false, seed: 7919 * (k + 1), hall: true };
    // (step 12: a hall left whole, not split, has no lift: its floors were NaN, so buildHouse drew it two floors high,
    // under the hill on a slope; it is now as tall as its height says)
    return hallParts(l.polygon, local).map((p, j) => ({ ...one, id: j ? `M${k + 1}.${j}` : `M${k + 1}`, polygon: p.polygon, shared: p.shared,
      floors: p.core || !p.lift ? floors : Math.max(2, floors - p.lift), seed: one.seed + j * 31, hallRing: l.polygon }));
  });
  // Every lot in local metres, with its ground height and its middle (what the near ring measures to).
  // Step 12: a part of a hall on a slope stands on its own ground: no lower than its lowest corner, and high enough that
  // the hill up its far side buries no more than a third of its walls; below that a plain podium runs down to the lowest
  // corner. Grounded on the whole hall's lowest corner, the Baths of Titus (11 m from corner to corner) sank to the middle
  // of its roof into the hill up its north-east side, the ground over its back while its ink floated (Mac step 10, mid view).
  const hallGround = (lot) => {
    if (lot.monument?.parts) {
      // a monument of parts: on the lowest ground of its outline (a bridge: the water), its middle or the highest
      const g = outlinePoints(lot.polygon, kx, ky, 12).map((p) => groundAt(...p)), lo = Math.min(...g), on = lot.monument.on;
      const y = on === 'high' ? Math.max(...g) : on === 'low' ? lo : on === 'zero' ? 0 : Math.max(lo, groundAt(...lot.monument.center));
      return { y, podium: Math.max(0, y - lo) };
    }
    const g = lot.polygon.map((p) => groundAt(...p)), lo = Math.min(...g), hi = Math.max(...g);
    const y = Math.max(lo, hi - 0.33 * lot.floors * 3.2);
    return { y, podium: y - lo };
  };
  // Step 14 (Bart 12-21, "some houses in mid air"): every house's walls reach down to the lowest ground along its
  // outline (a 1.5 m skirt under its door left a gap under the downhill side of 54 houses on the hills, and under the
  // court houses, which stand on their highest corner), and, as lot.deep, on to the lowest the map may drape there from
  // coarser tiles further off (dem-sampler.js low; opts.lowAt).
  const lowAt = opts.lowAt ?? null;
  const feet = (lot, groundY) => {
    const ring = outlinePoints(lot.polygon, kx, ky, FOOT_STEP_M);
    const lo = Math.min(groundY, ...ring.map((p) => groundAt(...p) - base));
    const lows = lowAt ? ring.map((p) => lowAt(...p)).filter((h) => Number.isFinite(h)) : [];
    return { podium: groundY - lo, deep: lows.length ? Math.max(0, lo - (Math.min(...lows) - base)) : 0 };
  };
  const made = opts.made ?? null, keep = opts.keep ?? null;
  const lots = made?.lots ?? [];
  if (!made) for (const lot of [...(data.lots ?? []), ...halls, ...monuments]) {
    yield;
    const plain = lot.polygon.map(local), polygon = lot.monument?.parts ? plain : jitterLot(plain, lot);
    const m = lotMetrics({ ...lot, polygon: plain });
    const hg = lot.hall ? hallGround(lot) : null;
    // a hall stands on the lowest ground of its corners; a house round a garden court on the highest (step 8: on a
    // slope the draped ground rose over its court floor and the garden from the front's height, and only the bushes showed).
    // (a hall: each part on its own ground, hallGround above, step 12)
    const groundY = (lot.hall ? hg.y : lot.court ? Math.max(...lot.polygon.map((p) => groundAt(...p))) : groundAt(...(lot.front ?? lot.polygon[0]))) - base;
    const ft = feet(lot, groundY);
    // step 15: never more than PODIUM_MAX / DEEP_MAX (house-kit.js clampFeet): a bad height made towers of 226 m
    const { podium, deep } = clampFeet(Math.max(hg?.podium ?? 0, ft.podium), ft.deep, `lot ${lot.id}`);
    lots.push({
      lot: { ...lot, polygon, front: lot.front ? local(lot.front) : undefined, balcony_at: lot.balcony_at ? local(lot.balcony_at) : undefined, ...(podium > 0 ? { podium } : {}), ...(deep > 0 ? { deep } : {}) },
      groundY,
      shade: data.wall_shade?.[lot.id],
      plain,          // the plan's own outline (hand.js jitterLot pulls a corner in): what the trees keep clear of
      cx: m.cx, cz: m.cz,
      r: Math.max(...plain.map((p) => Math.hypot(p[0] - m.cx, p[1] - m.cz))),
    });
  }
  // look4/bridges (bart on Paris's bridge of houses, "that bridge looks aweful"): the houses on a bridge are houses of the town, raised by
  // the same rules, with a foot on the deck instead of the ground (common.py bridge_houses; y: metres over the bridge's own foot).
  if (!made) for (const host of lots.slice(-monuments.length || lots.length)) for (const [k, h] of (host.lot.monument?.houses ?? []).entries()) {
    yield;
    const plain = h.polygon.map(local), lot = { ...h, id: `${host.lot.id}.${k}`, bridge: true, podium: -0.9 };
    const m = lotMetrics({ ...lot, polygon: plain });
    lots.push({
      lot: { ...lot, polygon: plain, front: local(h.front) }, groundY: host.groundY + h.y, plain, cx: m.cx, cz: m.cz,
      style: h.look && style ? Object.fromEntries(Object.entries({ ...style, ...h.look }).map(([key, v]) => [key, v && style[key] && typeof v === 'object' && !Array.isArray(v) ? { ...style[key], ...v } : v])) : null,
      r: Math.max(...plain.map((p) => Math.hypot(p[0] - m.cx, p[1] - m.cz))),
    });
  }
  // Bart 12-22 ("we can't have buildings inside of each other"): every building that stands, in one index (no-overlap.js):
  // the plan's landmarks, halls and lots (build_plan.py laid those out by the same rule) and the monuments drawn by code
  // (opts.monuments, the Colosseum). The town beyond the plan, the trees and what hangs on the walls give way to it.
  // (a scene set up from `made` asks it only for a house built here after all)
  let index_ = null;
  const index = () => (index_ ??= cityIndex(data, { monuments: opts.monuments, far: made?.far?.blocks }));
  const tops = new Map(lots.map((l) => [l.lot.id, l.groundY + (l.lot.floors || 2) * FLOOR_H + 4.4]));
  // a balcony (1.3 m at most) or an awning on a wall hangs only above every building within its reach (lot.clear: wall ->
  // the height it must stay over; a landmark, a hall or a far block: never)
  yield;
  for (const [k, l] of lots.entries()) {
    if (k % 64 === 63) yield;
    if (l.lot.hall || l.lot.bridge) continue;
    const topOf = (it) => tops.get(it.id) ?? Infinity;
    if (!made) { const clear = wallClearance(l.lot, index(), topOf); if (clear) l.lot.clear = clear; }
    if (!made && style) { l.lot.jut = jutRoom(l.lot, lotMetrics(l.lot).street, index()); l.lot.beside = besideOf(l.lot, index(), roofReach(style)); }
    if (l.lot.clear) l.lot.hang = (ring, y) => hangCheck(l.lot, index(), topOf)(ring, y);
  }
  // look3/facades: a party wall whose neighbour the plan left out (dropped beside a landmark or the river) is open to the eye
  // from the ground up: its `lower` is 0, so it gets its windows (vernacular.js)
  if (style && !made) for (const [k, l] of lots.entries()) {
    if (k % 256 === 255) yield;
    const R = l.lot.polygon, n = R.length;
    for (const e of l.lot.shared ?? []) {
      if (l.lot.hall || l.lot.bridge || l.lot.lower?.[e] !== undefined) continue;
      const a = R[e], b = R[(e + 1) % n], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (len < 3) continue;
      let nx = (b[1] - a[1]) / len, nz = -(b[0] - a[0]) / len;
      if (((a[0] + b[0]) / 2 - l.cx) * nx + ((a[1] + b[1]) / 2 - l.cz) * nz < 0) { nx = -nx; nz = -nz; }
      const by = (t) => index().at(a[0] + (b[0] - a[0]) * t + nx * 1.5, a[1] + (b[1] - a[1]) * t + nz * 1.5, (it) => it.id !== l.lot.id).length > 0, stands = [0.3, 0.5, 0.7].map(by);
      if (style.frame && (n > 4 || stands.includes(false) || !by(0.12) || !by(0.88))) (l.lot.partly ??= []).push(e);   // round 6: a shallower house next to it: the rest of the wall shows, as a blank sheet
      if (!stands.includes(true)) l.lot.lower = { ...l.lot.lower, [e]: 0 };
    }
  }
  if (keep) keep.lots = lots.map((l) => ({ ...l, lot: { ...l.lot, hang: undefined } }));
  const buildRaw = (i, detail, eaves) => {
    const l = lots[i];
    if (l.lot.monument?.parts) return buildMonument(variedPortico(l.lot.monument, l.lot.seed), l.groundY, { podium: l.lot.podium, deep: l.lot.deep, origin: local(l.lot.monument.center), detail });
    if (style && !l.lot.hall) return buildVernacular(l.lot, l.groundY, l.shade, seeded(l.lot.seed ?? 1), { detail, eaves }, l.style ?? style);
    return buildHouse(l.lot, l.groundY, l.shade, seeded(l.lot.seed ?? 1), { detail, eaves });
  };
  // look army r1, shape (hand.js, LOOK.shape): every building leans, sags and settles a little, as a pen draws it
  const build = (i, detail, eaves) => Object.assign(bendBuilding(buildRaw(i, detail, eaves), lots[i].groundY), { landmark: !!lots[i].lot.monument?.parts });   // landmark: its lines stay whole (ink-lines.js)

  const uniforms = opts.uniforms ?? createCityUniforms();
  // the town's own look, in uniforms of its own: the rest are shared by every town on the map, and a town is built only once
  Object.assign(uniforms, {
    uInkAir: { value: new THREE.Vector3(120, 800, style ? 1 : 0.75) },
    uPlainTile: { value: style?.roof?.plain ? 1 : 0 },
    uFlat: { value: new THREE.Vector2(style?.wash?.lift ?? PAPER_WASH.lift, style?.wash?.sat ?? PAPER_WASH.sat) },
    ...detailUniforms(style),
  });
  const group = new THREE.Group();
  group.name = 'street-scene';
  const flags = new Uint8Array(Math.max(1, lots.length));
  const flagTex = new THREE.DataTexture(flags, flags.length, 1, THREE.RedFormat, THREE.UnsignedByteType);
  flagTex.magFilter = flagTex.minFilter = THREE.NearestFilter;
  flagTex.needsUpdate = true;
  uniforms.uNearFlags.value = flagTex;
  const time = uniforms.uNow ??= nowUniform();
  const taken = new Uint8Array(flags.length);   // 1: the near ring draws this house, and the far one is not needed under it any more
  const groundTex = new THREE.DataTexture(Float32Array.from(lots.length ? lots.map((l) => l.groundY) : [0]), Math.max(1, lots.length), 1, THREE.RedFormat, THREE.FloatType);
  groundTex.magFilter = groundTex.minFilter = THREE.NearestFilter;
  groundTex.needsUpdate = true;
  uniforms.uGroundY.value = groundTex;

  // ---- far: all houses, detail 0 ----------------------------------------------------------------------
  let farTriangles = 0, farEdges = 0, vertexBytes = 0;
  const tiles = [];
  const frustum = new THREE.Frustum(), sphere = new THREE.Sphere(), clip = new THREE.Matrix4();
  /**
   * Hide the far tiles that lie wholly outside the view. Only the four side planes are tested: the
   * map's near and far planes are not three's.
   * @param {THREE.Matrix4} projection the matrix the group is drawn with (clip from local metres)
   * @param {boolean} [showRing] a view along the ground: the roofs beyond the plan show (towards the horizon), the back
   *   houses in the yards do not (they stand behind the fronts). false: the roofs beyond the plan go, unless ringFar
   * @param {boolean} [ringFar] a view from high up (step 8): the roofs beyond the plan show too, so the town's edge thins
   *   out into the country instead of ending at the plan's straight edges
   * @param {boolean} [showBack] false leaves the back houses out from high up too (the town still lies nearly flat there)
   */
  /** A tile's own switch: turned to `want`, its share told to its material, hidden once it is gone. Returns whether it is under way. */
  const ask = (t, want) => {
    const { s, met } = t.userData;
    s.turn(want, time, 0, !met || !t.visible);     // (one outside the picture at once)
    t.userData.met = true;
    const share = s.share(time.value);
    t.material.uniforms.uShare.value = share;
    if (share === 0) t.visible = false;
    return Math.abs(share) < 1;
  };
  const cull = (projection, showRing = true, ringFar = false, showBack = true) => {
    clip.multiplyMatrices(projection, group.matrixWorld);
    frustum.setFromProjectionMatrix(clip);
    for (const t of [...tiles, ...backTiles, ...ringTiles]) {
      sphere.copy(t.geometry.boundingSphere);
      sphere.radius += 5;
      t.visible = [0, 1, 2, 3].every((k) => frustum.planes[k].distanceToPoint(sphere.center) >= -sphere.radius);
      // (and its box, tighter than its sphere: a flat tile's sphere reaches 100 m under and over the town)
      const bb = t.geometry.boundingBox;
      if (t.visible && bb) t.visible = [0, 1, 2, 3].every((k) => { const { normal: n, constant } = frustum.planes[k]; return n.x * (n.x > 0 ? bb.max.x : bb.min.x) + n.y * (n.y > 0 ? bb.max.y : bb.min.y) + n.z * (n.z > 0 ? bb.max.z : bb.min.z) + constant >= -5; });
    }
    for (const t of [...tiles, ...backTiles, ...ringTiles]) if (t.geometry.userData.shown === 0) t.visible = false;   // step 13: every house of it culled (houseCull)
    // which of the roofs beyond the plan this view asks for: a tile that changes comes or goes softly (lod-fade.js)
    const eye = uniforms.uEye.value;
    let ringFades = false;
    for (const t of ringTiles) {
      const far = eye.distanceTo(t.geometry.boundingSphere.center), keep = t.userData.s.on ? KEEP : 1;
      const want = showRing
        // (not a tile with a few dozen houses at the very end of the town, over 1200 m off: a call for some specks in the haze; and
        // the closer rows of the crowded city by the Tiber (plan.json dense) only from among them: behind the hills they are not seen)
        ? !t.userData.edge && !(t.geometry.userData.triangles < 800 && far > 1200 * keep) && !(t.userData.dense && far > (t.userData.quarter && eye.y < OVER_WALLS_M ? QUARTER_LOW_M : (style?.far || !t.userData.quarter) && eye.y > (t.userData.quarter ? OVER_WALLS_M : 90) ? DENSE_HIGH_M : DENSE_M) * keep)
        : ringFar;
      ringFades = ask(t, want) || ringFades;
    }
    // step 9: from high up nearly every tile of the roofs beyond the plan shows (22 calls in the far view): then they are
    // drawn as one mesh, built the first time a view asks for it (street views never pay its memory)
    const ringOn = ringTiles.filter((t) => t.visible).length;
    if (ringFar && !showRing && !ringFades && ringOn > RING_MERGE) {
      if (!ringAll && !ringJoining && ringTiles.length) {
        // (put together between two frames, never in one: on the way down into Rome it held the picture for a moment; the tiles
        // draw on until then)
        ringJoining = setTimeout(() => {
          ringAll = new THREE.Mesh(joined(ringTiles.map((t) => t.geometry)), nearMaterial);
          ringAll.frustumCulled = false;
          ringAll.visible = false;
          ringAll.name = 'far-roofs-all';
          group.add(ringAll);
        }, 0);
      }
      if (ringAll) {
        // only the tiles in view of the one mesh, and in them only what is turned to the eye: from high up they cost most of all
        // (4 ms a frame over Rome; Mac, check 51). Asked again once the eye has moved a tenth of its height
        const d = ringAll.userData, step = Math.max(15, 0.1 * eye.y), key = ringTiles.map((t) => (t.visible ? 1 : 0)).join('');
        if (key !== d.key || !d.eye || d.eye.distanceTo(eye) > 0.9 * d.step) {
          Object.assign(d, { key, step, eye: eye.clone() });
          const g = ringAll.geometry, P = g.getAttribute('position');
          if (!g.index) g.setIndex(new THREE.BufferAttribute(new Uint32Array(P.count), 1));
          let n = 0, at = 0;
          for (const t of ringTiles) { const c = t.geometry.getAttribute('position').count; if (t.visible) n = facing(P, at, at + c, eye, step, g.index.array, n); at += c; }
          g.setDrawRange(0, n);
          g.userData.shown = n / 3;
          g.index.clearUpdateRanges(); g.index.addUpdateRange(0, n);
          g.index.needsUpdate = true;
        }
        for (const t of ringTiles) t.visible = false;
        ringAll.visible = true;
      }
    } else if (ringAll) ringAll.visible = false;
    // the back houses in the yards (step 8) fill the blocks seen from above; along the ground they stand behind the street
    // fronts, and the near ring draws the ones close to the eye
    // (and from high up far off, seen at a flat angle: the fronts stand before them there too)
    let backs = 0;
    for (const t of backTiles) {
      const c = t.geometry.boundingSphere.center, flat = BACK_FLAT * (t.userData.s.on ? 1 / KEEP : 1);
      ask(t, !showRing && showBack && !(eye.y < 1e5 && eye.y - c.y < flat * Math.hypot(eye.x - c.x, eye.z - c.z)));
      if (t.visible) backs = Math.max(backs, t.userData.s.at(time.value));
    }
    if (backInk) { backInk.visible = backs > 0; backInk.material.uniforms.uShare.value = backs; }
  };
  const farInk = { mesh: null, all: null, hids: null, ways: null, total: 0 };
  const farMaterial = createWashMaterial(uniforms, { hideNear: true });
  const nearMaterial = createWashMaterial(uniforms);
  // the ring's own houses: the far houses' shader, the other side of the switch (so no shader more)
  const ringSide = { ...uniforms, uNearSide: { value: 1 } }, ringMaterial = createWashMaterial(ringSide, { hideNear: true });
  const backTiles = [];
  let backInk = null, backEdges = 0;
  let farShrubs = [];                // per lot: the bushes and small trees of its court, for the far pools
  if (lots.length) {
    const houses = [];
    farShrubs = made?.shrubs ?? [];
    if (keep) Object.assign(keep, { shrubs: farShrubs, tiles: [] });
    // one mesh per tile of the town, each with the sphere that holds it (culled by hand in cull())
    const addTile = (prefix, key, ids, starts, ends, g) => {
      const list = prefix === 'houses' ? tiles : backTiles;
      // step 13: where each house's vertices start, for the index that leaves out the ring's houses and those behind the eye
      g.userData.ids = ids;
      g.userData.starts = starts;
      g.userData.ends = ends;   // round 6: per house, where each of its groups ends (house-sides.js)
      farTriangles += g.userData.triangles;
      const mesh = new THREE.Mesh(g, prefix === 'houses' ? farMaterial : createWashMaterial({ ...uniforms, uShare: { value: 1 } }, { hideNear: true }));
      mesh.userData.s = new Switch(true);
      mesh.frustumCulled = false;      // MapLibre's matrix is not a camera three.js can cull with
      mesh.name = list.length || prefix !== 'houses' ? `${prefix}-${key}` : 'houses';
      group.add(mesh);
      list.push(mesh);
      if (keep) keep.tiles.push({ prefix, key, ids, starts, ends, g: geometryData(g) });
    };
    const inkFor = (ids) => {
      const segs = inkOf(ids.map((i) => houses[i]));
      const hids = new Float32Array(segs.length / 7), ways = new Uint32Array(segs.length / 7);   // ways: from which sides a line can be seen (house-sides.js)
      let e = 0;
      for (const i of ids) {
        ways.set(edgeSides(houses[i], lots[i].lot.polygon, !!lots[i].lot.monument || !!lots[i].lot.hall), e);
        for (let k = 0; k < houses[i].edges.length; k++) hids[e++] = i;
      }
      return { segs, hids, ways };
    };
    const inked = [];   // per tile, in their order: its pen lines
    if (made) for (const t of made.tiles) { addTile(t.prefix, t.key, t.ids, t.starts, t.ends, geometryFrom(t.g)); yield; }
    else {
      // the back houses in the yards in tiles of their own, bigger, which street views leave out (cull)
      const byTile = new Map(), byBack = new Map();
      lots.forEach((l, i) => {
        const back = !!l.lot.back, T = back ? FAR_TILE_M : TILE_M, m = back ? byBack : byTile;
        const key = `${Math.floor(l.cx / T)},${Math.floor(l.cz / T)}`;
        if (!m.has(key)) m.set(key, []);
        m.get(key).push(i);
      });
      // (told by the number of houses, some 300 triangles each: the tiles are the same for whoever builds a share of them)
      foldSmall(byTile, () => 1, 200);   // round 6: 5000 triangles before; which houses are drawn is asked house by house (houseCull), so a bigger tile costs nothing but saves a call
      foldSmall(byBack, () => 1, 5);
      const all = [[byTile, 'houses'], [byBack, 'back-houses']].flatMap(([m, prefix]) => [...m].map(([key, ids]) => ({ key, ids, prefix })));
      const mine = Array.isArray(share) ? shareOut(all, share[1], (t) => t.ids.length)[share[0]] : share ? [] : all;
      for (const { key, ids, prefix } of mine) {
          for (const i of ids) {
            const h = houses[i] = build(i, 0, false);
            farShrubs[i] = { bush: [...h.pieces.bushA, ...h.pieces.bushB], smallTree: h.pieces.smallTree };
            yield;
          }
          const sorted = ids.map((i) => sortSides(houses[i], !!lots[i].lot.monument || !!lots[i].lot.hall, !!style?.frame));
          const g = packHouses(sorted.map((q) => q.house), ids), ends = new Uint32Array(ids.length * GROUPS);
          g.computeBoundingSphere(); g.computeBoundingBox();
          const starts = new Uint32Array(ids.length + 1);
          ids.forEach((i, k) => { starts[k + 1] = starts[k] + houses[i].triangles * 3; sorted[k].ends.forEach((e, j) => { ends[k * GROUPS + j] = starts[k] + e * 3; }); });
          addTile(prefix, key, ids, starts, ends, g);
          yield;
          inked.push({ at: all.findIndex((t) => t.key === key && t.prefix === prefix), prefix, ...inkFor(ids) });
          for (const i of ids) houses[i] = null;
          yield;
      }
      if (keep) { keep.tiles.forEach((t, k) => { t.at = inked[k].at; }); keep.inked = inked; }
      if (Array.isArray(share)) return null;
    }
    vertexBytes = farTriangles * 3 * VERTEX_BYTES;
    const { front, backs } = made?.ink ?? inkTogether(inked);
    yield;
    farEdges = front.segs.length / 7;
    // step 13: the front ink is compacted to the houses the far tiles draw (houseCull); a copy of all of it is kept
    farInk.all = front.segs.slice();
    farInk.hids = front.hids.slice();
    farInk.ways = front.ways;
    farInk.total = farEdges;
    const lines = createInkMesh(front.segs, uniforms, { hids: front.hids });
    yield;
    farInk.mesh = lines;
    lines.name = 'ink';
    group.add(lines);
    if (backs.segs.length) {
      backEdges = backs.segs.length / 7;
      backInk = createInkMesh(backs.segs, { ...uniforms, uShare: { value: 1 } }, { hids: backs.hids });
      backInk.name = 'ink-back';
      group.add(backInk);
    }
  }

  // ---- beyond the plan: roofs to the horizon (far-roofs.js), where the ground is known -----------------------
  let ringTriangles = 0;
  const ringTiles = [];
  let ringBlocks = [], ringAll = null, ringJoining = 0;
  const addRing = (key, blocks, g) => {
    ringTriangles += g.userData.triangles;
    g.userData.blocks = blocks;
    const mesh = new THREE.Mesh(g, createWashMaterial({ ...uniforms, uShare: { value: 1 } }));
    mesh.userData.s = new Switch(true);
    mesh.frustumCulled = false;
    mesh.name = `far-roofs-${key}`;
    group.add(mesh);
    mesh.userData.edge = key.startsWith('edge-');
    mesh.userData.dense = key.startsWith('dense-');
    mesh.userData.quarter = key.startsWith('dense-q');
    ringTiles.push(mesh);
    if (keep) keep.far.tiles.push({ key, blocks, g: geometryData(g) });
  };
  if (made?.far) {
    ringBlocks = made.far.blocks;
    for (const t of made.far.tiles) { addRing(t.key, t.blocks, geometryFrom(t.g)); yield; }
  } else if (lots.length && opts.groundFar && !made) {
    const kxl = kx, kyl = ky;
    let bx0 = Infinity, bz0 = Infinity, bx1 = -Infinity, bz1 = -Infinity;
    for (const l of lots) { bx0 = Math.min(bx0, l.cx); bz0 = Math.min(bz0, l.cz); bx1 = Math.max(bx1, l.cx); bz1 = Math.max(bz1, l.cz); }
    const box = [bx0 - FAR_REACH, bz0 - FAR_REACH, bx1 + FAR_REACH, bz1 + FAR_REACH];
    const wet = opts.water ? waterKeepOut(opts.water, local, box, style ? style.far?.bank ?? 8 : undefined) : null;
    yield;
    // step 12: and none on the roads out of town (plan.json roads): a house 7 m or more from the road's middle
    const roads = data.roads?.coordinates?.length
      ? waterKeepOut({ features: [{ properties: { kind: 'river' }, geometry: data.roads }] }, local, box, 3) : null;
    // and none on the ground the plan keeps clear beyond its houses (plan.json clear: a precinct, the strip along a wall)
    const clear = data.clear ? waterKeepOut({ features: [{ properties: { kind: 'area' }, geometry: data.clear }] }, local, box, 4) : null;
    const wetOrClear = clear ? (x, z) => clear(x, z) || !!wet?.(x, z) : wet;
    const keepOut = wetOrClear && roads ? (x, z) => wetOrClear(x, z) || roads(x, z) : wetOrClear ?? roads;
    yield;
    const field = data.origin ? planField(data) : null;
    // the crowded streets round the Circus Maximus (plan.json quarter): rows of insulae along drawn lanes
    const quarter = data.quarter ? { lanes: data.quarter.lanes.coordinates.map((l) => l.map(local)), widths: data.quarter.widths, inside: inRings(data.quarter.area, local), keepOut: wet } : null;
    yield;
    // land at sea level is land where the pack draws the town's own water (Alexandria, Venice); else it may be the sea
    const low = style && opts.water ? -30 : 0.5;
    const blocks = yield* buildFarRoofsSteps(lots.filter((l) => !l.lot.monument?.parts).map((l) => [l.cx, l.cz]), (x, z) => {
      const h = opts.groundFar(lng0 + x / kxl, lat0 - z / kyl);
      return h === null || !(h > low) ? null : h - base;
    }, { keepOut, field, quarter, index: index(), far: style?.far ?? null, dense: data.dense ? inRings(data.dense, local) : null, lowY: lowAt ? (x, z) => { const h = lowAt(lng0 + x / kxl, lat0 - z / kyl); return Number.isFinite(h) ? h - base : null; } : null });
    const byTile = new Map();
    // step 11: the blocks close round the plan (which close the gap between it and the town round it from high up) in
    // tiles of their own, left out of views along the ground: there the plan's own houses stand in front of them, and
    // they doubled the triangles of the hero
    for (const b of blocks) {
      const wide = b.quarter ? QUARTER_TILE_M : FAR_TILE_M, [ox, oz] = b.quarter ? QUARTER_AT : [0, 0], key = `${b.quarter ? 'dense-q' : b.d < RING_EDGE_M ? 'edge-' : b.extra ? 'dense-' : ''}${Math.floor((b.cx + ox) / wide)},${Math.floor((b.cz + oz) / wide)}`;
      if (!byTile.has(key)) byTile.set(key, []);
      byTile.get(key).push(b);
    }
    // what the checks ask of a block (grounds), and the index if a scene set up from `keep` needs it
    ringBlocks = [...byTile.values()].flat().map((b) => ({ cx: b.cx, cz: b.cz, g: b.g, foot: b.foot, deep: b.deep, corners: b.corners }));
    if (keep) keep.far = { blocks: ringBlocks, tiles: [] };
    foldSmall(byTile, (b) => b.triangles, 12000);
    for (const [key, list] of byTile) {
      const g = packHouses(list);
      g.computeBoundingSphere(); g.computeBoundingBox();
      addRing(key, list.map((b) => ({ cx: b.cx, cz: b.cz, r: 12, triangles: b.triangles })), g);
      yield;
    }
  }

  // ---- step 13: what the far tiles and their ink submit ----------------------------------------------------
  // Each tile draws through an index of the houses it shows: none of the near ring's (their wash and ink were thrown away
  // in the vertex shader, but still sent: about a fifth of the hero's triangles), and in a view along the ground none well
  // behind the eye or far off to the side. Refreshed when the ring refills, or the eye has moved HOUSE_STEP or turned.
  const HOUSE_STEP = 20, HOUSE_TURN = Math.cos((12 * Math.PI) / 180), HOUSE_CONE = 0.58;   // round 4: 55 degrees to either side, asked again every 12 (was 65 and 20)
  // round 4: beyond this many metres the pen has dropped a house's inner lines (ink-hand.js dropI), so they are not sent
  const INNER_INK_M = 200;
  const houseView = { eye: null, forward: null, on: false };
  const shows = (i, view) => !taken[i] && inView(lots[i], view);
  /** Is what stands round (cx, cz), r metres across from its middle, in front of the eye? */
  const inView = (l, view) => {
    if (!view) return true;
    // (from a point `behind` the eye where the view looks down: the ground at the picture's lower edge lies under or behind the
    // eye there, and its houses went while the pen of the yards' houses, which is not asked, stayed: frames without a house)
    const b = view.behind ?? 0, x = l.cx - view.eye[0] + b * view.forward[0], z = l.cz - view.eye[1] + b * view.forward[1];
    const ahead = x * view.forward[0] + z * view.forward[1], d = Math.hypot(x, z);
    if (ahead + l.r < -HOUSE_STEP) return false;
    return !(d > 80 && ahead + l.r + HOUSE_STEP < (d - l.r - HOUSE_STEP) * HOUSE_CONE);
  };
  // step 15: what each house showed at the last cull; a tile (and the ink) is indexed again only where that changed
  const shown = new Uint8Array(lots.length), was = new Uint8Array(lots.length);
  // round 6: which sides of each house the eye may see (house-sides.js), a bit a group; the timbers' distance is one bit more
  const sides = new Uint32Array(lots.length), wasSides = new Uint32Array(lots.length);
  let culled = false;
  /** Only the first n values of an attribute go to the graphics chip again. */
  const renew = (a, n) => { a.clearUpdateRanges(); a.addUpdateRange(0, n); a.needsUpdate = true; };
  let corners = new Uint32Array(0);   // room to list a tile's corners in
  const roomFor = () => { const most = Math.max(0, ...[...tiles, ...backTiles].map((t) => t.geometry.userData.starts?.[t.geometry.userData.ids.length] ?? 0), ...ringTiles.map((t) => t.geometry.userData.triangles * 3)); if (corners.length < most) corners = new Uint32Array(most); };
  /** The first n of those are what this mesh draws; its own list has room for half as many again, at most for all. */
  const listed = (g, n, most) => {
    if (!g.index || g.index.array.length < n) g.setIndex(new THREE.BufferAttribute(new Uint32Array(Math.min(most, Math.ceil(n * 1.5))), 1));
    g.index.array.set(corners.subarray(0, n));
    renew(g.index, n);
    g.setDrawRange(0, n);
    g.userData.shown = n / 3;
  };
  const houseCull = (view) => {
    houseView.eye = view?.eye ?? null;
    houseView.forward = view?.forward ?? null;
    houseView.behind = view?.behind ?? 0;
    houseView.on = true;
    was.set(shown);
    for (let i = 0; i < lots.length; i++) shown[i] = !shows(i, view) ? 0 : view && !lots[i].lot.monument && Math.hypot(lots[i].cx - view.eye[0], lots[i].cz - view.eye[1]) - lots[i].r > INNER_INK_M ? 2 : 1;
    wasSides.set(sides);
    const far = frameEnd(uniforms.uEye.value.y) + HOUSE_STEP + 20;    // (asked every HOUSE_STEP, and from the middle of a house)
    for (let i = 0; i < lots.length; i++) {
      if (!shown[i]) continue;
      if (!view) { sides[i] = 0xffffffff; continue; }
      const dx = view.eye[0] - lots[i].cx, dz = view.eye[1] - lots[i].cz;
      sides[i] = (seenSides(dx, dz, lots[i].r + HOUSE_STEP + 2) | (Math.hypot(dx, dz) < far ? 1 << 30 : 0)) >>> 0;
    }
    const first = !culled;
    // all of it, and never asked for less: as the meshes came, in their own order. Listed corner by corner Paris took 14 MB more, and all
    // its pen lines a second time, in the very frame the town first showed
    if (first && !view) {
      for (const t of [...tiles, ...backTiles]) if (t.geometry.userData.ids) t.geometry.userData.shown = t.geometry.userData.starts[t.geometry.userData.ids.length] / 3;
      for (const t of ringTiles) t.geometry.userData.shown = t.geometry.userData.triangles;
      farInk.shown = farInk.total;
      return;
    }
    culled = true;
    roomFor();
    let any = first;
    for (const t of [...tiles, ...backTiles]) {
      const g = t.geometry, { ids, starts, ends } = g.userData;
      if (!ids) continue;
      if (!first && g.index && !ids.some((i) => shown[i] !== was[i] || (shown[i] && sides[i] !== wasSides[i]))) continue;
      any = true;
      if (!first && g.index && !ids.some((i) => !shown[i] !== !was[i] || (shown[i] && sides[i] !== wasSides[i]))) continue;   // only the pen's lines changed
      const a = corners;
      let n = 0;
      for (let k = 0; k < ids.length; k++) {
        if (!shown[ids[k]]) continue;
        const bits = sides[ids[k]], fine = bits >>> 30 & 1;
        for (let j = 0, v = starts[k]; j < GROUPS; j++) { const e = ends[k * GROUPS + j]; if (groupSeen(bits, j, fine)) for (; v < e; v++) a[n++] = v; v = e; }
      }
      listed(g, n, starts[ids.length]);
    }
    // round 4: the blocks beyond the plan too
    for (const t of ringTiles) {
      const g = t.geometry, list = g.userData.blocks;
      const a = corners;
      let n = 0, v = 0;
      for (const b of list) { const end = v + b.triangles * 3; if (inView(b, view)) for (; v < end; v++) a[n++] = v; v = end; }
      listed(g, n, g.userData.triangles * 3);
    }
    if (farInk.mesh && any) {
      const g = farInk.mesh.geometry, src = farInk.all, hid = farInk.hids, ways = farInk.ways;
      const buf = g.getAttribute('aStart').data, dst = buf.array, hdst = g.getAttribute('aHid').array;
      let n = 0;
      for (let e = 0; e < farInk.total; e++) {
        const see = shown[hid[e]];
        if (!see || !(ways[e] & sides[hid[e]]) || (see === 2 && src[e * 7 + 6] % 4 < 0.85)) continue;
        for (let j = 0; j < 7; j++) dst[n * 7 + j] = src[e * 7 + j];
        hdst[n++] = hid[e];
      }
      g.instanceCount = n;
      renew(buf, n * 7);
      renew(g.getAttribute('aHid'), n);
      farInk.shown = n;
    }
  };
  /** Refresh houseCull when the view has moved enough. view null: everything but the ring. */
  const houseCullFor = (view) => {
    if (!view) { if (!houseView.on || houseView.eye) houseCull(null); return; }
    const e = houseView.eye, f = houseView.forward;
    if (!e || Math.hypot(view.eye[0] - e[0], view.eye[1] - e[1]) >= HOUSE_STEP || Math.abs((view.behind ?? 0) - houseView.behind) >= HOUSE_STEP / 2 || view.forward[0] * f[0] + view.forward[1] * f[1] < HOUSE_TURN) houseCull(view);
  };

  // ---- near ring -----------------------------------------------------------------------------------------
  const pools = {
    eave: createPiecePool(eaveUnitGeometry(), nearMaterial, 'roof.eave.unit', 2048),
    imbrex: createPiecePool(imbrexGeometry(), nearMaterial, 'roof.imbrex', 1024),
    antefix: createPiecePool(antefixGeometry(), nearMaterial, 'roof.antefix', 256),
    box: createPiecePool(boxGeometry(), nearMaterial, 'box', 2048),
  };
  // drawn plants (foliage.js): the bushes of the courts here, the trees below, in one material of their own; made ahead
  // (plants.js loadPlants, opts.plants) or grown here, one per step
  const plants = new Map();
  // the trees of the plan beyond pine and cypress (plan.trees[].species): grown in a worker too where the scene may wait
  const species = extraSpecies(data.trees ?? []), plantKeys = plantList(species);
  if (species.length && opts.plants && opts.plantsPending) growPlants(plantKeys, opts.plants);
  for (const [key, maker, args] of plantKeys) {
    // opts.plantsPending(): the plants are still coming in (plants.js plantsGrown fills as the worker grows them): wait
    while (!opts.plants?.has(key) && (opts.plantsPending?.() || (opts.plantsPending && plantPending(key)))) yield 'wait';
    if (opts.plants?.has(key)) { plants.set(key, opts.plants.get(key)); continue; }
    plants.set(key, makePlant(maker, args));
    yield;
  }
  const leafMaterial = createLeafMaterial(uniforms);
  const plantPool = (g, name) => { const p = createPiecePool(g, leafMaterial, name, 64); p.object.renderOrder = 1; return p; };
  pools.bushA = plantPool(plants.get('bush-0'), 'bush-a');
  pools.bushB = plantPool(plants.get('bush-1'), 'bush-b');
  pools.smallTree = plantPool(plants.get('small-tree'), 'small-tree');
  for (const p of Object.values(pools)) group.add(p.object);
  // the courts beyond the near ring: the same plants in a dozen clumps
  const farPools = { bush: plantPool(plants.get('bush-far'), 'bush-far'), smallTree: plantPool(plants.get('small-tree-far'), 'small-tree-far') };
  for (const p of Object.values(farPools)) group.add(p.object);
  // view: as in fillTrees; a view along the ground sees no court far behind it or past the thinning of the trees
  let highEye = null;   // where the eye stood when a view from high up was last filled
  // the near ring: ring: lot -> { s: its Switch, h: the house as drawn, eaves, e: the Switch of its eave units }
  const near = { focus: null, mesh: null, ink: null, houses: 0, triangles: 0, edges: 0, windows: 0, shutters: 0, balconies: 0, list: [], faceEye: null, ahead: null, ring: new Map() };
  const shrubs = new Map();   // lot -> its Switch
  const fillFarShrubs = (view = null, atOnce = false) => {
    const recs = [], codes = [];
    farShrubs.forEach((f, i) => {
      if (!f || !(f.bush?.length || f.smallTree?.length)) return;
      const was = shrubs.get(i), keep = was?.on ? KEEP : 1;
      let on = !near.ring.get(i)?.on;
      if (on && !view && highEye) on = Math.hypot(lots[i].cx - highEye[0], highEye[1], lots[i].cz - highEye[2]) <= HIGH_SHRUBS * keep;
      if (on && view) {
        const x = lots[i].cx - view.eye[0], z = lots[i].cz - view.eye[1];
        on = x * view.forward[0] + z * view.forward[1] > -TREE_BEHIND - (view.behind ?? 0) && Math.hypot(x, z) < TREE_THIN * (view.reach ?? 1) * keep;
      }
      if (!was && on) shrubs.set(i, new Switch(false));
      shrubs.get(i)?.turn(on, time, 0, atOnce);
      const s = shrubs.get(i);
      if (s && (s.on || s.at(time.value) > 0)) { recs.push(f); codes.push(s.code); } else shrubs.delete(i);
    });
    for (const k of Object.keys(farPools)) farPools[k].fill(recs.map((r) => r[k]), codes);
  };
  fillFarShrubs(null, true);
  // The Roman kit's pieces join when the file is in: the wares of the shops, and the trees (near and far level).
  const kit = opts.kit ?? null;
  const KIT_POTS = ['amphora', 'dolium', 'bowl'];
  const treePools = {};
  let kitIn = false;
  const WHITE = { r: 1, g: 1, b: 1 };
  // view: {eye, forward} of a view along the ground; trees well behind the eye are left out then
  const sownTown = (data.trees ?? []).some((t) => t.sown);
  /**
   * Which drawing of tree i stands in this view: { key, thin }, null where it is left out, or false where it stands outside the picture
   * (it may come and go there at once). was: what stands now; it keeps its place a little past where another would take it.
   */
  const treeFor = (i, view, was) => {
    const t = placed[i], [tx, tz] = t.at ?? [t.x, t.z], sp = treeSpecies(t.species), keep = was ? KEEP : 1;
    // each shape in sight is a draw call: where trees were sown, one shape does
    const keyOf = (level) => `${sp}-${t.sown || (sownTown && level) ? 0 : i % PLANT_SEEDS[sp][level]}-${level}`;
    if (!view) {
      // the Via Appia's trees stand in a view only (like its tombs, out of sight from the town): the whole road's
      // trees drawn far would add ~90k triangles to every view without a near ring
      if (t.at) return null;
      const d = highEye ? Math.hypot(tx - highEye[0], t.y - highEye[1], tz - highEye[2]) : 0, thin = !t.set && d > HIGH_THIN * (was && !was.thin ? KEEP : 1);
      if (!t.set && highEye && ((i % 2 && d > HIGH_THIN * keep) || (i % 4 && thin && Math.hypot(tx - highEye[0], tz - highEye[2]) > HIGH_THIN * 1.6 * keep))) return null;
      const small = highEye && d * 15 / (t.height_m || 10) > TREE_SPECK(sp) * (was?.key.endsWith('-3') ? 1 / KEEP : 1);
      return { key: keyOf(small ? 3 : 2), thin };
    }
    const x = tx - view.eye[0], z = tz - view.eye[1], ahead = x * view.forward[0] + z * view.forward[1], d = Math.hypot(x, z), reach = (view.reach ?? 1) * keep;
    if (ahead < -TREE_BEHIND - (view.behind ?? 0) || (d > TREE_NEAR && !view.behind && ahead < d * TREE_CONE)) return false;
    // in a street view the far park thins to one tree in three: a few pines on the skyline, as the target has them,
    // not a wall of wood (and a third of the triangles); the trees set by hand always stand
    if (d > TREE_FAR * reach || (!t.set && i % 3 !== 0 && d > TREE_THIN * reach)) return null;
    const seen = Math.hypot(tx - view.eye[0], tz - view.eye[1], uniforms.uEye.value.y - t.y) * 15 / (t.height_m || 10);
    const now = was ? Number(was.key.slice(-1)) : 4, k0 = now === 0 ? KEEP : 1, k1 = now <= 1 ? KEEP : 1;
    return { key: keyOf(seen < TREE_NEAR * k0 ? 0 : seen < (t.sown ? SOWN_MID : TREE_MID) * k1 || (t.set && d < TREE_THIN * k1) ? 1 : seen < TREE_SPECK(sp) * (now <= 2 ? KEEP : 1) ? 2 : 3), thin: false };
  };
  const putTree = (out, i, { thin }) => {
    const t = placed[i], [tx, tz] = t.at ?? [t.x, t.z];
    const k = Math.max(1, t.height_m || 10) * (thin ? 1.12 : 1);
    const a = i * 2.399963, c = Math.cos(a) * k * (t.slim ?? 1), sn = Math.sin(a) * k * (t.slim ?? 1);
    // no two alike (round 19): each a little wider one way than the other, and leaning its own way; never wider where a roof is near
    const h1 = (i * 0.6180) % 1, h2 = (i * 0.3871 + 0.3) % 1, over = (t.slim ?? 1) < 1 ? 0.16 : 0.3, wx = 0.84 + over * h1, wz = 0.84 + over * h2;
    place(out, [tx, t.y, tz], [c * wx, 0, sn * wx], [(h1 - 0.5) * 0.12 * k, k, (h2 - 0.5) * 0.12 * k], [-sn * wz, 0, c * wz], WHITE);
  };
  // per tree what is drawn of it: the drawing that stands (or comes), and those that go
  const standing = [];   // i -> { of: { key, thin }, s: Switch } | undefined
  let going = [];        // { i, of, s }
  let treeView = null, treesEnd = 0;
  const fillTrees = (view = null, atOnce = false) => {
    if (!kitIn) return;
    const now = time.value, lists = Object.fromEntries(Object.keys(treePools).map((k) => [k, { recs: [], codes: [] }]));
    const back = new Map(), e = uniforms.uEye.value;
    treeView = { eye: view ? [...view.eye] : null, forward: view ? [...view.forward] : null, behind: view?.behind ?? 0, reach: view?.reach ?? 1, y: e.y };
    going = going.filter((g) => g.s.at(now) > 0);
    let later = 0;
    for (const g of going) back.set(`${g.i} ${g.of.key}`, g);
    for (let i = 0; i < placed.length; i++) {
      const was = standing[i], of = treeFor(i, view, was?.of ?? null);
      if (was && of && of.key === was.of.key) { was.of = of; continue; }
      // still coming in: its next drawing waits until this one is whole, or the wall behind it showed through the two of them
      if (was && of && !atOnce && was.s.at(now) < 1) { later = Math.max(later, was.s.t + FADE_S); continue; }
      // not all in the same moment where many change together: each within a third of a second of its own
      const wait = 0.35 * ((i * 0.6180) % 1), quick = atOnce || of === false || was === false;
      if (was) { was.s.turn(false, time, wait, quick); if (was.s.at(now) > 0) { const g = { i, of: was.of, s: was.s }; going.push(g); } }
      if (!of) { standing[i] = of === false ? false : undefined; continue; }
      // one that was on its way out turns round
      const g = back.get(`${i} ${of.key}`), s = g ? g.s : new Switch(false);
      if (g) going.splice(going.indexOf(g), 1);
      s.turn(true, time, wait, quick);
      standing[i] = { of, s };
    }
    const put = (i, of, s) => { const l = lists[of.key], rec = []; putTree(rec, i, of); l.recs.push(rec); l.codes.push(s.code); };
    standing.forEach((w, i) => { if (w) put(i, w.of, w.s); });
    for (const g of going) put(g.i, g.of, g.s);
    treesEnd = Math.max(later, going.length ? Math.max(...going.map((g) => g.s.t)) + FADE_S : 0);
    if (later) time.until = Math.max(time.until, later);
    for (const key of Object.keys(lists)) treePools[key].fill(lists[key].recs, lists[key].codes);
  };
  /** The trees (and the bushes of the courts further off) asked again, where the eye has moved or turned enough, or the last of the going have gone. */
  const treesFor = (view) => {
    const v = treeView, e = uniforms.uEye.value;
    if (v?.eye && !(treesEnd && time.value >= treesEnd)) {
      const step = TREE_STEP + 0.1 * Math.max(0, e.y);
      if (Math.hypot(view.eye[0] - v.eye[0], view.eye[1] - v.eye[1], e.y - v.y) < step && view.forward[0] * v.forward[0] + view.forward[1] * v.forward[1] > TREE_TURN
        && Math.abs((view.behind ?? 0) - v.behind) < 10 && Math.abs((view.reach ?? 1) - v.reach) < 0.04) return;
    }
    const jump = !!v?.eye && Math.hypot(view.eye[0] - v.eye[0], view.eye[1] - v.eye[1]) > JUMP_M;
    fillTrees(view, jump);
    fillFarShrubs(view, jump);
  };
  const applyKit = () => {
    if (kitIn || !kit?.ready) return false;
    for (const name of KIT_POTS) {
      const g = kit.get(name, 2) ?? kit.get(name, 1);   // the far level: the wares are seen from 25 m and more
      if (!g) continue;
      pools[name] = createPiecePool(g, nearMaterial, `kit.${name}`, 128);
      group.add(pools[name].object);
    }
    // the trees are drawn ones (foliage.js); they join with the kit so the town changes over once
    for (const sp of ['pine', 'cypress', ...species]) for (const [level, seeds] of PLANT_SEEDS[sp].entries()) for (let seed = 0; seed < seeds; seed++) {
      const key = `${sp}-${seed}-${level}`;
      treePools[key] = plantPool(plants.get(key), key);
      group.add(treePools[key].object);
    }
    for (const m of meshes) { group.remove(m); m.geometry.dispose(); }   // the built trees make way
    meshes.length = 0;
    kitIn = true;
    fillTrees();
    return true;
  };
  const cache = new Map();   // "index:eaves" -> built house
  const clearNear = () => {
    if (near.mesh) { group.remove(near.mesh); near.mesh.geometry.dispose(); near.mesh = null; }
    if (near.ink) { group.remove(near.ink); near.ink.geometry.dispose(); near.ink.material.dispose(); near.ink = null; }
    for (const p of Object.values(pools)) p.fill([]);
    Object.assign(near, { focus: null, houses: 0, triangles: 0, edges: 0, windows: 0, shutters: 0, balconies: 0, list: [], faceEye: null });
  };
  /** How far each house of the ring has taken over, into the texture both its drawings read. Returns whether the far houses must be listed again. */
  const tell = () => {
    let listAgain = false, any = false;
    for (const [i, r] of near.ring) {
      const at = r.s.at(time.value), byte = Math.round(at * 255), whole = r.s.on && at >= 1 ? 1 : 0;
      if (flags[i] !== byte) { flags[i] = byte; any = true; }
      if (taken[i] !== whole) { taken[i] = whole; listAgain = true; }
      if (!r.s.on && at <= 0) near.ring.delete(i);
    }
    if (any) flagTex.needsUpdate = true;
    return listAgain;
  };
  /** The ring's houses round focus f, in order: [lot index, with eave units]. */
  const ringOf = (eye, forward, f) => {
    const out = [];
    lots.forEach((l, i) => {
      const d = Math.hypot(l.cx - f[0], l.cz - f[1]);
      if (d > NEAR_RADIUS) return;
      const ex = l.cx - eye[0], ez = l.cz - eye[1];
      const more = near.ring.get(i)?.eaves ? EAVE_KEEP : 0;
      out.push([i, Math.hypot(ex, ez) <= EAVE_RADIUS + more && ex * forward[0] + ez * forward[1] > -15 - more]);
    });
    return out;
  };
  /** A ring house in detail 1, from the cache or built now. */
  const nearHouse = (i, eaves) => {
    const key = `${i}:${eaves ? 1 : 0}`;
    let h = cache.get(key);
    if (!h) {
      h = slimHouse(build(i, 1, eaves));
      keepHouse(key, h);
    }
    return h;
  };
  const keepHouse = (key, h) => { cache.set(key, h); if (cache.size > CACHE_MAX) cache.delete(cache.keys().next().value); };
  /** Have a ring's missing houses built by opts.near (a worker). false when it cannot: they are built here, as before. */
  const asked = new Set();
  const askNear = (ring) => {
    if (!opts.near) return false;
    const list = ring.filter(([i, eaves]) => {
      const key = `${i}:${eaves ? 1 : 0}`, h = cache.get(key);
      if (h) { cache.delete(key); cache.set(key, h); }   // the last to go: the ring still waits for its other houses
      return !h && !asked.has(key);
    });
    if (list.length && !opts.near(list, (i, eaves, h) => { const key = `${i}:${eaves ? 1 : 0}`; asked.delete(key); if (h && !cache.has(key)) keepHouse(key, h); })) { asked.clear(); return false; }
    for (const [i, eaves] of list) asked.add(`${i}:${eaves ? 1 : 0}`);
    return true;
  };
  /**
   * Step 15: build the ring's houses for a view ahead of time, into the cache, until performance.now() passes `until`
   * (the class is still coming down to the ring's zoom: its first refill then finds them built).
   * @returns {boolean} whether all of them are built
   */
  const prepareNear = ({ eye, forward, ahead = NEAR_AHEAD }, until = Infinity) => {
    if (!lots.length) return true;
    const f = [eye[0] + forward[0] * Math.min(ahead, NEAR_AHEAD), eye[1] + forward[1] * Math.min(ahead, NEAR_AHEAD)];
    const ring = ringOf(eye, forward, f);
    if (until < Infinity && askNear(ring)) return true;
    for (const [i, eaves] of ring) {
      if (cache.has(`${i}:${eaves ? 1 : 0}`)) continue;
      if (performance.now() > until) return false;
      nearHouse(i, eaves);
    }
    return true;
  };
  /**
   * Keep the near ring round the eye. Cheap when nothing moved; a refill rebuilds the ring's houses
   * (cached per house) and refills the piece pools.
   * @param {{eye:[number,number], forward:[number,number], ahead?:number, behind?:number, enabled?:boolean, budget?:number}} view eye and unit view
   *   direction on the ground in local metres [x, z]; ahead: how far in front of the eye the focus may lie; behind: how far behind it
   *   the picture reaches (seenBehind); budget: the
   *   milliseconds a call may spend building the new ring's houses (step 15): the ring is refilled once they are all built,
   *   and until then the houses stay as they are drawn (the far mesh, or the last ring), a frame or a few
   * @returns {boolean} whether the ring was refilled
   */
  const updateNear = ({ eye, forward, ahead = NEAR_AHEAD, behind = 0, enabled = true, budget = Infinity, reach = 1, fade = 0 }) => {
    time.fade = fade;
    time.value = clock();
    const joined = applyKit(), listAgain = near.ring.size > 0 && tell();
    if (!enabled || !lots.length) {
      const e = uniforms.uEye.value, moved = e.y < 1e5 && (!highEye || Math.hypot(e.x - highEye[0], e.y - highEye[1], e.z - highEye[2]) > HIGH_STEP);
      if (moved) highEye = [e.x, e.y, e.z];
      if (near.focus) {
        near.focus = near.ahead = null;
        for (const r of near.ring.values()) r.s.turn(false, time);
        tell();
        if (near.ring.size) fillFacing();
        fillTrees(); fillFarShrubs();
      } else if (moved || (treesEnd && time.value >= treesEnd)) { fillTrees(); fillFarShrubs(); }
      if (near.mesh && !near.ring.size) clearNear();
      if (listAgain && !houseView.eye) houseCull(null); else houseCullFor(null);
      return false;
    }
    if (joined) near.focus = null;
    const f = [eye[0] + forward[0] * Math.min(ahead, NEAR_AHEAD), eye[1] + forward[1] * Math.min(ahead, NEAR_AHEAD)], view = { eye, forward, behind, reach };
    if (listAgain) houseCull(view);
    if (near.focus) treesFor(view);
    if (!near.at || Math.hypot(f[0] - near.at[0], f[1] - near.at[1]) > 0.05) { near.at = f; near.since = time.value; }
    const off = near.focus ? Math.hypot(f[0] - near.focus[0], f[1] - near.focus[1]) : Infinity;
    if (off < NEAR_STEP && !(off > NEAR_REST_M && time.value - near.since > NEAR_REST_S)) {
      group.userData.nearPending = off > NEAR_REST_M;   // (asks for the frames until then)
      houseCullFor({ eye, forward, behind });
      const e = uniforms.uEye.value;
      if (near.faceEye && Math.hypot(e.x - near.faceEye[0], e.y - near.faceEye[1], e.z - near.faceEye[2]) >= FACE_STEP) fillFacing();
      return false;
    }
    const ring = ringOf(eye, forward, f);
    if (budget < Infinity) {
      const until = performance.now() + budget;
      if (ring.some(([i, eaves]) => !cache.has(`${i}:${eaves ? 1 : 0}`)) && askNear(ring)) { houseCullFor({ eye, forward, behind }); group.userData.nearPending = true; return false; }
      for (const [i, eaves] of ring) {
        if (cache.has(`${i}:${eaves ? 1 : 0}`)) continue;
        if (performance.now() > until) { houseCullFor({ eye, forward, behind }); group.userData.nearPending = true; return false; }
        nearHouse(i, eaves);
      }
      // its fittings and pen lines a frame before it shows: with the rest of the refill they made one long frame
      // (one frame, no more: in a quick flight the ring is another one every frame, and is then filled as it is)
      const key = ring.map(([i, eaves]) => `${i}:${eaves ? 1 : 0}`).join();
      if (near.ahead && near.ahead.key !== key) near.ahead = { stale: true };
      if (!near.ahead) {
        near.ahead = { key, ...facingOf(ring.map(([i, eaves]) => nearHouse(i, eaves))) };
        houseCullFor({ eye, forward, behind });
        group.userData.nearPending = true;
        return false;
      }
    }
    const facing = near.ahead?.key ? near.ahead : null;
    near.ahead = null;
    group.userData.nearPending = false;
    const jump = !!near.focus && Math.hypot(f[0] - near.focus[0], f[1] - near.focus[1]) > JUMP_M;
    clearNear();
    near.focus = f;
    const houses = [], now = new Map(ring.map(([i, eaves]) => [i, eaves]));
    for (const [i, r] of near.ring) if (!now.has(i)) r.s.turn(false, time, 0, jump);
    for (const [i, eaves] of ring) {
      const h = nearHouse(i, eaves), r = near.ring.get(i) ?? { s: new Switch(false), e: new Switch(false) };
      near.ring.set(i, r);
      r.s.turn(true, time, 0, jump);
      if (eaves && !r.eaves) r.e = new Switch(false);
      r.e.turn(eaves, time, 0, jump);
      Object.assign(r, { h, eaves });
      houses.push(h);
      near.windows += h.windows;
      near.shutters += h.shutters;
      near.balconies += h.balcony ? 1 : 0;
    }
    tell();
    houseCull(view);
    near.houses = houses.length;
    if (!treeView?.eye || joined) { fillTrees(view, joined); fillFarShrubs(view, joined); }
    else fillFarShrubs(view, jump);
    if (!near.ring.size) return true;
    near.list = [...near.ring.keys()];        // the ring's, and those on their way out of it
    const g = packHouses(near.list.map((i) => near.ring.get(i).h), near.list);
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(f[0], uniforms.uEye.value.y, f[1]), NEAR_RADIUS * 2);   // (to sort by: never culled; see joined)
    near.triangles = g.userData.triangles;
    near.mesh = new THREE.Mesh(g, ringMaterial);
    near.mesh.frustumCulled = false;
    near.mesh.name = 'houses-near';
    group.add(near.mesh);
    near.ink = createInkMesh([], ringSide, { hids: new Float32Array(0) });
    near.ink.name = 'ink-near';
    group.add(near.ink);
    fillFacing(budget < Infinity ? facing : null, ring);
    return true;
  };
  // step 13: the ring's fittings, eave units and ink that face the eye (facingParts), again each time it moves FACE_STEP
  function facingOf(list) {
    const e = uniforms.uEye.value, eye = [e.x, e.y, e.z];
    const parts = list.map((h) => ({ ...facingParts(h, eye), landmark: h.landmark }));
    return { eye, parts, segs: inkOf(parts) };
  }
  /**
   * A house of the ring that gains or loses its eave tiles is drawn with other pen lines round them. The lines it had not come in FADE_S
   * and those it has no more go, still drawn meanwhile: swapped at once, two in a hundred of the picture changed in one frame as
   * the eye came to rest (Rome; Mac, check 53).
   */
  function goOver(segs, hids, parts, ids) {
    const now = time.value, key = (a, q) => a[q] * 73.1 + a[q + 1] * 179.3 + a[q + 2] * 283.7 + a[q + 3] * 419.9 + a[q + 4] * 547.1 + a[q + 5] * 661.3;
    const keys = (a) => { const s = new Set(); for (let q = 0; q < a.length; q += 7) s.add(key(a, q)); return s; };
    let since = null, at = 0;
    const gone = [];
    parts.forEach((p, k) => {
      const n = p.segs ? p.segs.length / 7 : p.edges.length, r = near.ring.get(ids[k]), mine = segs.subarray(at * 7, (at + n) * 7);
      if (time.fade && r.lines && r.lines.eaves !== r.eaves) { r.over = { from: r.lines.segs, t: now }; time.until = Math.max(time.until, now + FADE_S); }
      if (r.over && now - r.over.t >= FADE_S) r.over = null;
      if (r.over) {
        const had = keys(r.over.from), has = keys(mine), t = Math.max(r.over.t, 1e-3);
        since ??= new Float32Array(segs.length / 7);
        for (let e = 0; e < n; e++) if (!had.has(key(mine, e * 7))) since[at + e] = t;
        for (let q = 0; q < r.over.from.length; q += 7) if (!has.has(key(r.over.from, q))) gone.push([r.over.from.subarray(q, q + 7), ids[k], -t]);
      }
      r.lines = { eaves: r.eaves, segs: mine };
      at += n;
    });
    if (!gone.length) return { segs, hids, since };
    const n = segs.length / 7, all = new Float32Array(segs.length + gone.length * 7), who = new Float32Array(n + gone.length), when = new Float32Array(n + gone.length);
    all.set(segs); who.set(hids); when.set(since);
    gone.forEach(([s, id, t], g) => { all.set(s, (n + g) * 7); who[n + g] = id; when[n + g] = t; });
    return { segs: all, hids: who, since: when };
  }
  /** @param {object|null} made facingOf the houses of `ring`, worked out a frame ahead */
  function fillFacing(made = null, ring = null) {
    const first = made ? ring.map(([i]) => i) : [], rest = made ? near.list.filter((i) => !first.includes(i)) : near.list.filter((i) => near.ring.has(i));
    const ids = [...first, ...rest], more = made && !rest.length ? null : facingOf(rest.map((i) => near.ring.get(i).h));
    const parts = [...(made?.parts ?? []), ...(more?.parts ?? [])], sets = [made?.segs, more?.segs].filter((q) => q?.length);
    let segs = sets[0] ?? new Float32Array(0);
    if (sets.length > 1) { segs = new Float32Array(sets[0].length + sets[1].length); segs.set(sets[0]); segs.set(sets[1], sets[0].length); }
    const hids = new Float32Array(segs.length / 7);
    let at = 0;
    parts.forEach((p, k) => { const n = p.segs ? p.segs.length / 7 : p.edges.length; hids.fill(ids[k], at, at += n); });
    const pen = goOver(segs, hids, parts, ids);
    near.faceEye = made?.eye ?? more.eye;
    near.edges = hids.length;
    if (near.ink) { near.ink.geometry.dispose(); near.ink.geometry = buildInkGeometry(pen.segs, pen.hids, pen.since); }
    const codes = ids.map((i) => near.ring.get(i).s.code), tiles_ = ids.map((i) => { const { s, e, eaves } = near.ring.get(i); return s.on && eaves ? e.code : s.code; });
    for (const k of Object.keys(pools)) pools[k].fill(parts.map((h) => h.pieces[k] ?? []), EAVE_POOLS.has(k) ? tiles_ : codes);
  }

  // step 10: no tree whose crown would stand in a roof (a lot or a hall's wing): from the mid view they grew through the
  // roofs of the halls (Mac step 9). The trees set by hand to frame a view always stand.
  const lotGrid = new Map();
  const LG = 40;
  if (!made) lots.forEach((l, i) => {
    const xs = l.plain.map((p) => p[0]), zs = l.plain.map((p) => p[1]);
    for (let gx = Math.floor(Math.min(...xs) / LG); gx <= Math.floor(Math.max(...xs) / LG); gx++) {
      for (let gz = Math.floor(Math.min(...zs) / LG); gz <= Math.floor(Math.max(...zs) / LG); gz++) {
        const k = `${gx},${gz}`;
        if (!lotGrid.has(k)) lotGrid.set(k, []);
        lotGrid.get(k).push(i);
      }
    }
  });
  const underRoof = (x, z, r) => {
    for (const gx of [Math.floor((x - r) / LG), Math.floor((x + r) / LG)]) for (const gz of [Math.floor((z - r) / LG), Math.floor((z + r) / LG)]) {
      for (const i of lotGrid.get(`${gx},${gz}`) ?? []) {
        const poly = lots[i].plain;
        let c = false, d = Infinity;
        for (let a = 0, b = poly.length - 1; a < poly.length; b = a++) {
          const [ax, az] = poly[a], [bx, bz] = poly[b];
          if ((az > z) !== (bz > z) && x < ((bx - ax) * (z - az)) / (bz - az) + ax) c = !c;
          const dx = bx - ax, dz = bz - az;
          const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
          d = Math.min(d, Math.hypot(x - ax - t * dx, z - az - t * dz));
        }
        if (c || d < r) return true;
      }
    }
    return false;
  };
  const placed = made?.placed ?? [];
  // the trees of the Via Appia (plan.json appia.trees_from on), kilometres out, are drawn where the map's ground has them
  // (no-overlap.js mapLocal: the flat metres put them 20-40 m off their shadows), and checked in the plan's metres as the rest
  const farFrom = data.appia?.trees_from ?? Infinity, farTo = data.appia?.trees_to ?? Infinity, onMap = Number.isFinite(farFrom) ? mapLocal(data.origin).to : null;
  let treeNo = 0;
  if (!made) for (const src of data.trees ?? []) {
    const [x, z] = local([src.lng, src.lat]);
    const t = { x, z, lng: src.lng, lat: src.lat, y: groundAt(src.lng, src.lat) - base, species: src.species, height_m: src.height_m, variant: src.variant, set: !!src.set, sown: !!src.sown };
    if (treeNo++ >= farFrom && treeNo <= farTo) t.at = onMap([src.lng, src.lat]);
    // and none whose trunk stands in a building of the index (a hall, a landmark that is no walled ground, the Colosseum,
    // a block of the town beyond the plan: no-overlap.js)
    if (t.set || (!underRoof(t.x, t.z, (t.height_m || 10) * CROWN_REACH[treeSpecies(t.species)]) && !index().at(t.x, t.z, (it) => !it.open).length)) {
      const sp = treeSpecies(t.species), h = t.height_m || 10;
      const room = DRAWN_REACH[sp] ? index().clearance(t.x, t.z, Math.max(YARD_ROOM, h * DRAWN_REACH[sp] + 0.2), (it) => !it.open) : Infinity;
      if (DRAWN_REACH[sp]) t.slim = slimFor(sp, h, room);   // its crown stays off the roofs
      // squeezed between two houses it is no tree any more but a green wall that climbs the roofs: none sown there
      if (!t.sown || (room >= YARD_ROOM && !(t.slim < SLIM_LEAST))) placed.push(t);
    }
    if (placed.length % 16 === 0) yield;
  }
  if (keep) keep.placed = placed;
  const { meshes, triangles: builtTreeTris } = createTreeMeshes(placed, uniforms);
  for (const m of meshes) group.add(m);
  // the monuments of the Via Appia (plan.json tombs, tombs.js), each chunk drawn only while the eye is near it
  let tombGroup = null;
  if (data.tombs?.length) {
    tombGroup = yield* buildTombsSteps(data.tombs, data.origin, groundAt, base, uniforms, { road: data.appia?.line });
    group.add(tombGroup);
    yield;
  }
  // the Circus Maximus and the palaces of the Palatine (plan.json circus, palaces: circus.js), built and drawn only near them
  const greatLocal = data.circus || data.palaces ? mapLocal(data.origin) : null;
  const great = greatLocal ? buildGreat(data, (x, z) => groundAt(...greatLocal.from([x, z])) - base, uniforms, { pack: packHouses, inkOf, ask: opts.great ?? null, busy: () => !!near.ahead?.key, lowAt: lowAt ? (x, z) => { const h = lowAt(...greatLocal.from([x, z])); return Number.isFinite(h) ? h - base : NaN; } : null }) : null;
  if (great) group.add(great);
  // the streets close by: crisp stones, a raised kerb in Rome (street-mesh.js), over the map's own paving
  // and the water, its quays and its banks close by (shore-mesh.js), over the map's own; Rome's river is out of sight of its plan
  const { streets: streetData, shore: shoreData } = made ?? (share === 'stand' ? { streets: null, shore: null } : yield* groundSteps());
  if (keep) Object.assign(keep, { streets: streetData, shore: shoreData });
  const streets = streetData && streetMesh(streetData, uniforms, paving);
  if (streets) group.add(streets);
  yield;
  const shore = shoreData && shoreMesh(shoreData, data, uniforms, style);
  if (shore) group.add(shore);
  if (made) made.streets = made.shore = null;   // the meshes have what they need of it
  yield;
  /** How much of them shows at a zoom: none far out, where the map's own paving carries on. */
  const showStreets = (zoom, bearing = null) => {
    const t = clamp01((zoom - STREET_FADE[0]) / (STREET_FADE[1] - STREET_FADE[0]));
    const high = clamp01((uniforms.uEye.value.y - STREETS_TOP[0]) / (STREETS_TOP[1] - STREETS_TOP[0]));   // from high up its stones are under a pixel, and it cost 2.6 ms a frame (Mac, check 50)
    for (const [m, k] of [[streets, t * (1 - high)], [shore, t]]) if (m) { m.material.uniforms.uStreet.value = k; m.visible = k > 0; }
    if (shore && bearing !== null && shore.userData.look(bearing, uniforms.uNow.value, t === 0)) uniforms.uNow.until = Math.max(uniforms.uNow.until ?? 0, uniforms.uNow.value + 0.1);   // (the map draws on)
  };
  const treeTriangles = () => (kitIn ? Object.values(treePools).reduce((s, t) => s + t.triangles(), 0) : builtTreeTris);

  const farShown = () => [...tiles, ...backTiles].reduce((s, t) => s + (t.visible ? t.geometry.userData.shown ?? t.geometry.userData.triangles : 0), 0);
  const ringMeshes = () => (ringAll ? [...ringTiles, ringAll] : ringTiles);
  const ringShown = () => ringMeshes().reduce((s, t) => s + (t.visible ? t.geometry.userData.shown ?? t.geometry.userData.triangles : 0), 0);
  /** What is submitted right now. Trees: the triangles of the crowns that show. */
  const stats = () => {
    const pieces = Object.fromEntries(Object.entries(pools).map(([k, p]) => [k, p.count]));
    const pieceTriangles = [...Object.values(pools), ...Object.values(farPools)].reduce((s, p) => s + p.triangles(), 0);
    const pieceCalls = [...Object.values(pools), ...Object.values(farPools)].filter((p) => p.count > 0).length;
    const treeTris = treeTriangles();
    const treeCalls = kitIn ? Object.values(treePools).filter((t) => t.count > 0).length : meshes.length;
    return {
      houses: lots.length,
      nearHouses: near.houses,
      triangles: (streets?.visible ? streets.userData.triangles : 0) + (shore?.visible ? shore.userData.triangles : 0) + farShown() + ringShown() + near.triangles + pieceTriangles + treeTris + ((farInk.shown ?? farEdges) + (backInk?.visible ? backEdges : 0) + near.edges) * 2,
      ringTriangles, ringShown: ringShown(), ringTiles: ringTiles.length, ringTilesShown: ringMeshes().filter((t) => t.visible).length,
      farTriangles, farShown: farShown(), tiles: tiles.length + backTiles.length, tilesShown: [...tiles, ...backTiles].filter((t) => t.visible).length, nearTriangles: near.triangles, pieceTriangles, streetTriangles: streets?.visible ? streets.userData.triangles : 0, shoreTriangles: shore?.visible ? shore.userData.triangles : 0, treeTriangles: treeTris, trees: Object.fromEntries(Object.entries(treePools).map(([k, p]) => [k, p.count])), inkEdges: (farInk.shown ?? farEdges) + (backInk?.visible ? backEdges : 0) + near.edges,
      pieces, windows: near.windows, shutters: near.shutters, balconies: near.balconies,
      drawCalls: [...tiles, ...backTiles].filter((t) => t.visible).length + ringMeshes().filter((t) => t.visible).length + (lots.length ? 1 : 0) + (backInk?.visible ? 1 : 0) + (near.mesh ? 2 : 0) + pieceCalls + treeCalls + (streets?.visible ? 1 : 0) + (shore?.visible ? shore.userData.calls : 0),
      vertexBytes: vertexBytes + near.triangles * 3 * VERTEX_BYTES,
    };
  };

  group.userData = {
    treesStanding: placed,   // the ground's shade goes by them (ground-style.js)
    uniforms,
    stats,
    baseElevation: base,
    origin: data.origin,
    local,
    updateNear,
    /** True while updateNear waits for its new ring's houses (its time budget ran out): ask for another frame. */
    nearPending: false,
    prepareNear,
    /** One house in detail, built here (town-work.js). */
    /** One of its near houses made anew, for another page's ring (town-work.js). */
    makeNear: (i, eaves) => slimHouse(build(i, 1, eaves)),
    /** True while the Circus or the palaces are still being built (circus.js): ask for another frame. */
    greatPending: () => !!great?.userData.pending(),
    great,
    cull,
    showStreets,
    /** How far over the ground the drawn street lies at a spot: more on a raised walk, 0 off it (people.js). */
    stepUp: (x, z) => streets?.userData.stepUp(x, z) ?? 0,
    /** What stands where, for checks: each lot's footprint, its ground (y) and its wall foot; trees; the roofs beyond the plan. Local metres. */
    grounds: () => ({
      lots: lots.map((l) => ({ id: l.lot.id, polygon: l.lot.polygon, y: l.groundY, foot: l.groundY - SKIRT - (l.lot.podium ?? 0), deep: l.lot.deep ?? 0, hall: !!l.lot.hall, court: !!l.lot.court })),
      trees: placed.map((t) => ({ x: t.x, z: t.z, y: t.y, lng: t.lng, lat: t.lat })),
      tombs: tombGroup?.userData.grounds() ?? [],
      palaces: great?.userData.grounds() ?? [],
      far: ringBlocks.map((b) => ({ cx: b.cx, cz: b.cz, y: b.g, foot: b.foot, deep: b.deep, corners: b.corners })),
    }),
    dispose() {
      clearTimeout(ringJoining);
      clearNear();
      for (const p of [...Object.values(pools), ...Object.values(farPools)]) p.dispose();
      for (const t of Object.values(treePools)) t.dispose();
      flagTex.dispose();
      streets?.userData.dispose();
      shore?.userData.dispose();
      groundTex.dispose();
      ringMaterial.dispose();
      group.traverse((o) => { o.geometry?.dispose?.(); o.material?.dispose?.(); });
    },
  };
  return group;
}
