import * as THREE from 'three';
import { pacer } from './pace.js';
import { drain } from './ground-style.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { createWashMaterial } from './wash-material.js';
import { createInkMesh } from './ink-lines.js';
import { INK_WEIGHTS } from './palette.js';
import { createSolid } from './solid.js';
import { packHouses } from './street-scene.js';
import { geometryData, geometryFrom } from './town-data.js';

// The ships on a town's water (landmarks.json cities[].ships: {model, at: [lng, lat], bearing}). The models are existing ones
// (public/timemap/assets/ships, credits.json), low poly, bow at +X, waterline at y = 0, with the materials hull, deck, sail
// and rope. Here they are painted by those names in the town's own wash and ink and merged: one mesh and one ink for a town.

export const SHIPS_URL = '/timemap/assets/ships';

/** A few paints per part, so two boats side by side differ. */
const PAINT = {
  hull: ['#8a5f42', '#5c443a', '#b0855a', '#7a4a3c', '#94806a', '#9a6a45', '#4d4643'],
  deck: ['#d9b98a', '#cfae7e'],
  sail: ['#f7eed9', '#ecc99a', '#faf4e6', '#d99a74', '#f3dcb4'],
  rope: ['#7d6650'],
};
/** Venice in 1500: gondolas were painted in every colour; the law that made them black came later in that century. */
const BRIGHT = { 'galley-square-sail': ['#a5623c', '#8f4f36', '#b57f48', '#7d5236'], gondola: ['#8c3b34', '#4f6f86', '#5d4636', '#7d7a43', '#9c5a35'] };
/** Where the town does not say: no two hulls from one yard are quite alike. */
const LIKE = [[1, 1, 1], [0.93, 1.04, 0.95], [0.98, 0.94, 1.03], [0.9, 0.97, 0.92], [1.02, 1.03, 0.98]];
const RIPPLE = '#5a9cae';
/** The dark of the water under a hull: the town's own water (styles.js), a step deeper; blue lay loose on Venice's green. */
export const rippleOf = (water) => (/^#[0-9a-f]{6}$/i.test(water ?? '') ? `#${[1, 3, 5].map((i) => Math.round(parseInt(water.slice(i, i + 2), 16) * 0.86).toString(16).padStart(2, '0')).join('')}` : RIPPLE);
const SHADOW = '#c2a57c';   // of a boat on the sand
const EDGE_ANGLE = 38;

const shapes = new Map();   // model -> Promise<{tris: Float32Array, part: string[], edges: Float32Array, length, width}>

const toLine = (p, a, b) => { const d = b.map((v, j) => v - a[j]), l = d.reduce((n, v) => n + v * v, 0) || 1, t = Math.min(1, Math.max(0, p.reduce((n, v, j) => n + (v - a[j]) * d[j], 0) / l)); return Math.hypot(...p.map((v, j) => v - a[j] - t * d[j])); };
const cornerKey = (x, y, z) => `${Math.round(x * 50)},${Math.round(y * 50)},${Math.round(z * 50)}`;

/**
 * The sails of a ship, each cloth on its own, biggest first: the corners it has and the yard it hangs from, which is the one of
 * its three sides that lies along a spar (`spars`: the edges of the hull and masts, six numbers each).
 */
export function sailsOf(pos, part, spars = []) {
  const cloths = [];         // Map key -> corner
  part.forEach((name, f) => {
    if (name !== 'sail') return;
    const own = new Map([0, 3, 6].map((j) => pos.slice(f * 9 + j, f * 9 + j + 3)).map((v) => [cornerKey(...v), [...v]]));
    for (let k = cloths.length - 1; k >= 0; k--) if ([...own.keys()].some((c) => cloths[k].has(c))) { for (const [c, v] of cloths[k]) own.set(c, v); cloths.splice(k, 1); }
    cloths.push(own);
  });
  const lines = [];
  for (let i = 0; i < spars.length; i += 6) lines.push([spars.slice(i, i + 3), spars.slice(i + 3, i + 6)]);
  return cloths.map((at) => {
    const pts = [...at.values()];
    let a = pts[0], b = pts[0], c = pts[0], long = 0, off = -1;
    for (const p of pts) for (const q of pts) { const d = Math.hypot(...p.map((v, j) => v - q[j])); if (d > long) { long = d; a = p; b = q; } }
    for (const p of pts) { const d = toLine(p, a, b); if (d > off) { off = d; c = p; } }
    const far = ([p, q]) => [0.15, 0.32, 0.5, 0.68, 0.85].reduce((n, t) => { const m = p.map((v, j) => v + (q[j] - v) * t); return n + Math.min(...lines.map((l) => toLine(m, ...l))); }, 0);
    const yard = lines.length ? [[a, b], [b, c], [a, c]].map((o) => [far(o), o]).sort((x, y) => x[0] - y[0])[0][1] : [a, b];
    return { corners: new Set(at.keys()), yard, long };
  }).sort((x, y) => y.long - x.long);
}

/** What becomes of a corner of a sail: null where the cloth is ashore, on the yard where it is furled, else itself. */
export function clothAt(sails, rig, p) {
  if (!rig || rig === 'set') return p;
  const k = sails.findIndex((s) => s.corners.has(cornerKey(...p)));
  if (k < 0 || (rig === 'one' && k === sails.length - 1)) return p;   // `one`: the small one up, the great one furled
  if (rig === 'bare') return null;
  const [a, b] = sails[k].yard, d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = d[0] ** 2 + d[1] ** 2 + d[2] ** 2 || 1;
  const t = ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1] + (p[2] - a[2]) * d[2]) / l, on = [a[0] + t * d[0], a[1] + t * d[1], a[2] + t * d[2]];
  return on.map((v, j) => v + (p[j] - v) * 0.075);
}

/** A rope hangs: its triangles cut short along it and let down in the middle. `tris`: nine numbers each, one loose piece after another. */
export function slack(tris, sag = 0.035) {
  const boss = tris.map((_, i) => i), top = (i) => { while (boss[i] !== i) i = boss[i] = boss[boss[i]]; return i; }, seen = new Map();
  tris.forEach((t, i) => [0, 3, 6].forEach((j) => { const k = cornerKey(t[j], t[j + 1], t[j + 2]); if (seen.has(k)) boss[top(i)] = top(seen.get(k)); else seen.set(k, i); }));
  const pieces = new Map();
  tris.forEach((t, i) => { const k = top(i); if (!pieces.has(k)) pieces.set(k, []); pieces.get(k).push(t); });
  const out = [];
  for (const own of pieces.values()) {
    const pts = own.flatMap((t) => [t.slice(0, 3), t.slice(3, 6), t.slice(6, 9)]), reach = (p) => pts.reduce((m, q) => (Math.hypot(...q.map((v, j) => v - p[j])) > Math.hypot(...m.map((v, j) => v - p[j])) ? q : m), pts[0]);
    const a = reach(pts[0]), b = reach(a), d = b.map((v, j) => v - a[j]), long = Math.hypot(...d), flat = Math.hypot(d[0], d[2]);
    const wide = Math.max(...pts.map((p) => toLine(p, a, b)));
    if (long < 3 || wide > long * 0.06 || flat < long * 0.12) { out.push(...own); continue; }      // a block, a net, or a rope straight down
    const drop = (p) => { const t = Math.min(1, Math.max(0, p.reduce((n, v, j) => n + (v - a[j]) * d[j], 0) / long ** 2)); return [p[0], p[1] - 4 * t * (1 - t) * sag * flat, p[2]]; };
    const cut = (t) => {
      const c = [t.slice(0, 3), t.slice(3, 6), t.slice(6, 9)], l = c.map((p, j) => Math.hypot(...p.map((v, k) => v - c[(j + 1) % 3][k]))), j = l.indexOf(Math.max(...l));
      if (l[j] <= long / 7) { out.push(c.flatMap(drop)); return; }
      const [p, q, r] = [c[j], c[(j + 1) % 3], c[(j + 2) % 3]], m = p.map((v, k) => (v + q[k]) / 2);
      cut([...p, ...m, ...r]); cut([...m, ...q, ...r]);
    };
    own.forEach(cut);
  }
  return out;
}

/**
 * The oars of a boat drawn up on the sand, laid in it: afloat they hang beside the hull with the blade in the water, and ashore that
 * blade stood in the air. An oar: a loose piece that goes well under the boat, and what it touches. Returns a corner's place, by its key.
 */
export function oarsIn(pos, part, high = 0.5) {
  const boss = new Map(), top = (k) => { while (boss.get(k) !== k) k = boss.get(k); return k; }, at = new Map(), own = new Map(), out = new Map();
  part.forEach((name, f) => {
    if (name !== 'hull') return;
    const keys = [0, 3, 6].map((j) => { const v = Array.from(pos.slice(f * 9 + j, f * 9 + j + 3)), k = cornerKey(...v); if (!boss.has(k)) boss.set(k, k); at.set(k, v); return k; });
    boss.set(top(keys[1]), top(keys[0])); boss.set(top(keys[2]), top(keys[0]));
  });
  for (const k of at.keys()) { const t = top(k); if (!own.has(t)) own.set(t, []); own.get(t).push(k); }
  const box = (keys) => [0, 1, 2].map((j) => { const l = keys.map((k) => at.get(k)[j]); return [Math.min(...l), Math.max(...l)]; });
  const pieces = [...own.values()].map((keys) => ({ keys, box: box(keys) })).sort((a, b) => b.keys.length - a.keys.length), [hull, ...loose] = pieces;
  if (!hull) return out;
  for (const blade of loose.filter((q) => q.box[1][0] < hull.box[1][0] - 0.5)) {
    const thin = (q) => q.box[0][1] - q.box[0][0] < 0.2;
    const oar = [blade, ...loose.filter((q) => q !== blade && thin(q) && q.box.every(([lo, hi], j) => lo < blade.box[j][1] + 0.05 && hi > blade.box[j][0] - 0.05))].flatMap((q) => q.keys);
    const pts = oar.map((k) => at.get(k)), low = pts.reduce((m, p) => (p[1] < m[1] ? p : m)), up = pts.reduce((m, p) => (p[1] > m[1] ? p : m));
    const l = Math.hypot(up[1] - low[1], up[2] - low[2]) || 1, a = [(up[1] - low[1]) / l, (up[2] - low[2]) / l], mid = box(oar).map(([lo, hi]) => (lo + hi) / 2), side = Math.sign(mid[2]) * 0.32;
    // its length along the boat, the blade flat
    for (const k of oar) { const d = at.get(k).map((v, j) => v - mid[j]); out.set(k, [-(d[1] * a[0] + d[2] * a[1]), high + d[1] * a[1] - d[2] * a[0], side + d[0]]); }
  }
  return out;
}

/** The planks of a hull: where level cuts go through its skin, six numbers a line. */
export function strakes(pos, part, levels) {
  const out = [];
  for (let f = 0; f < part.length; f++) if (part[f] === 'hull') for (const y of levels) {
    const c = [0, 3, 6].map((j) => pos.slice(f * 9 + j, f * 9 + j + 3)), hit = [];
    for (let j = 0; j < 3; j++) { const a = c[j], b = c[(j + 1) % 3]; if ((a[1] > y) !== (b[1] > y)) { const t = (y - a[1]) / (b[1] - a[1]); hit.push(a.map((v, k) => v + (b[k] - v) * t)); } }
    if (hit.length === 2 && Math.hypot(...hit[0].map((v, k) => v - hit[1][k])) > 0.15) out.push(...hit[0], ...hit[1]);
  }
  return out;
}

/** A ship's triangles in metres, each with its part, and the edges worth a line. */
export const shipShape = (scene) => drain(shipShapeSteps(scene));
/** The same in steps, so that the flight goes on between them. */
export function* shipShapeSteps(scene) {
  scene.updateMatrixWorld(true);
  const pos = [], part = [], edges = [], edgePart = [];
  const box = new THREE.Box3().setFromObject(scene), size = box.getSize(new THREE.Vector3());
  const least = size.x / 45;
  const meshes = [];
  scene.traverse((o) => { if (o.isMesh) meshes.push(o); });
  for (const o of meshes) {
    yield;
    const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(o.matrixWorld);
    const name = Object.keys(PAINT).find((k) => String(o.material?.name || o.name).toLowerCase().includes(k)) ?? 'hull';
    const p = name === 'rope' ? slack(Array.from({ length: g.attributes.position.count / 3 }, (_, i) => Array.from(g.attributes.position.array.slice(i * 9, i * 9 + 9)))).flat() : g.attributes.position.array;
    for (let i = 0; i < p.length; i++) pos.push(p[i]);
    for (let i = 0; i < p.length / 9; i++) part.push(name);
    if (name === 'rope') continue;
    yield;
    const e = new THREE.EdgesGeometry(g, EDGE_ANGLE).attributes.position.array;
    for (let i = 0; i < e.length; i += 6) if (Math.hypot(e[i] - e[i + 3], e[i + 1] - e[i + 4], e[i + 2] - e[i + 5]) >= least) { for (let j = 0; j < 6; j++) edges.push(e[i + j]); edgePart.push(name); }
  }
  yield;
  const spars = edges.filter((_, i) => edgePart[Math.floor(i / 6)] === 'hull');
  // the hull's own lines: without them a round hull was one flat shape
  const lines = size.x > 9 ? strakes(pos, part, [0.035, 0.065].map((k) => k * size.x)) : [];
  for (const v of lines) edges.push(v);
  for (let i = 0; i < lines.length; i += 6) edgePart.push('plank');
  yield;
  return { tris: Float32Array.from(pos), part, edges: Float32Array.from(edges), edgePart, sails: sailsOf(pos, part, spars), length: size.x, width: size.z, mid: (box.min.x + box.max.x) / 2 };
}

/** Steps taken a few ms at a time, between the frames. */
async function paced(steps) {
  const rest = pacer();
  let r;
  while (!(r = steps.next()).done) await rest();
  return r.value;
}
const shapeOf = (model) => {
  if (!shapes.has(model)) shapes.set(model, new GLTFLoader().loadAsync(`${SHIPS_URL}/${model}.glb`).then((g) => paced(shipShapeSteps(g.scene))));
  return shapes.get(model);
};

/** The hull cut level at height y, as [x, z] round the boat: the floor of an open boat, so no water shows inside it. Oars reach out over the
 * water and are part of the hull in the models: what lies more than OAR_GAP beyond the planks is left out (Constantinople's dromons lay on a sheet of planks as wide as their oars). */
const OAR_GAP = 1.5;
export function hullSection({ tris, part, length, mid }, y = 0.22, bins = 12) {
  const cuts = Array.from({ length: bins }, () => []), from = mid - length / 2, step = length / bins;
  for (let i = 0, f = 0; i < tris.length; i += 9, f++) {
    if (part[f] !== 'hull') continue;
    for (let j = 0; j < 3; j++) {
      const a = i + j * 3, b = i + ((j + 1) % 3) * 3;
      if ((tris[a + 1] > y) === (tris[b + 1] > y)) continue;
      const t = (y - tris[a + 1]) / (tris[b + 1] - tris[a + 1]), x = tris[a] + t * (tris[b] - tris[a]), z = tris[a + 2] + t * (tris[b + 2] - tris[a + 2]);
      const k = Math.min(bins - 1, Math.max(0, Math.floor((x - from) / step)));
      cuts[k].push(Math.abs(z));
    }
  }
  const half = cuts.map((c) => {
    let most = 0;
    for (const z of c.sort((p, q) => p - q)) { if (most > 1 && z - most > OAR_GAP) break; most = z; }
    return most;
  });
  const used = half.map((h, k) => [from + (k + 0.5) * step, h]).filter(([, h]) => h > 0.05);
  return used.length < 3 ? [] : [...used, ...used.slice().reverse().map(([x, h]) => [x, -h])];
}

/**
 * One ship on the water at [x, z] (local metres), its waterline at y; the record buildHouse gives. `size`: its length, beam and
 * height times the model's. `rig`: 'set' (default), 'furled', 'one' (the small sail up, the great one furled) or 'bare'. `dry`: drawn up on
 * the sand: it leans over, and casts a shadow there.
 */
export const placeShip = (...args) => drain(placeShipSteps(...args));
/** The same in steps. */
export function* placeShipSteps(shape, model, [x, z], y, bearing, k = 0, { size = [1, 1, 1], rig, dry = false, water } = {}) {
  const S = createSolid(y, { skirt: 0 });
  const b = (bearing * Math.PI) / 180, fx = Math.sin(b), fz = -Math.cos(b);   // the bow's way
  const [sl, sb, sh] = size;
  // drawn up, a boat lies over on one side of its keel
  const lean = dry ? 0.2 * (k % 2 ? -1 : 1) : 0, cl = Math.cos(lean), sn = Math.sin(lean);
  const at = (px, py0, pz0, flat = !dry) => {
    const py = flat ? py0 : py0 * cl + pz0 * sn, pz = flat ? pz0 : pz0 * cl - py0 * sn;
    return [x + px * sl * fx - pz * sb * fz, y + py * sh, z + px * sl * fz + pz * sb * fx];
  };
  const colour = (part) => { const list = (part === 'hull' && BRIGHT[model]) || PAINT[part]; return list[k % list.length]; };
  const t = shape.tris, oars = dry ? (shape.oars ??= oarsIn(shape.tris, shape.part)) : null;
  const put = (v) => oars?.get(cornerKey(...v)) ?? v;
  for (let i = 0, f = 0; i < t.length; i += 9, f++) {
    if (f % 500 === 499) yield;
    const c = [0, 3, 6].map((j) => { const v = [t[i + j], t[i + j + 1], t[i + j + 2]]; return shape.part[f] === 'sail' ? clothAt(shape.sails, rig, v) : put(v); });
    if (c.includes(null)) continue;
    const [p, q, r] = c.map((v) => at(...v));
    const u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]];
    S.tri(p, q, r, [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], colour(oars?.has(cornerKey(t[i], t[i + 1], t[i + 2])) ? 'deck' : shape.part[f]));
  }
  yield;
  const e = shape.edges;
  for (let i = 0; i < e.length; i += 6) if (dry || e[i + 1] > 0 || e[i + 4] > 0) {
    const [p, q] = [0, 3].map((j) => { const v = [e[i + j], e[i + j + 1], e[i + j + 2]]; return shape.edgePart[i / 6] === 'sail' ? clothAt(shape.sails, rig, v) : put(v); });
    if (p && q) S.ink(at(...p), at(...q), shape.length > 30 && shape.edgePart[i / 6] !== 'plank' ? 'side' : 'fine');
  }
  // the dark of the water round the hull, so the ship lies in it: a hand's breadth wider than the boat is at the waterline (an oval of the ship's
  // whole length lay loose behind a galley's stern: its ram and stern post reach out over the water; Mac, check 65)
  const floor = (shape.floor ??= hullSection(shape));
  const own = !dry && floor.length > 0, N = own ? 22 : 14, L = shape.length * 0.54, W = Math.min(shape.width, shape.length * 0.24) * 0.5 + 0.5;
  // a smooth round of the hull's own length and breadth: along the cut itself it had hard corners (check 66). Its breadth: the second widest place, a steering oar is wider
  const half = floor.slice(0, floor.length / 2), amid = own ? (half[0][0] + half.at(-1)[0]) / 2 : 0, reach = own ? half.at(-1)[0] - amid + 0.7 : 0, beam = own ? half.map(([, h]) => h).sort((p, q) => q - p)[1] * 1.06 + 0.45 : 0;
  // (on the sand: its shadow, to the side it leans to)
  S.fan(Array.from({ length: N }, (_, i) => {
    const c = Math.cos((i / N) * 2 * Math.PI), q = Math.sin((i / N) * 2 * Math.PI);
    if (own) return at(amid + c * reach, 0.12, Math.sign(q) * Math.abs(q) ** 0.75 * beam, true);
    return at(shape.mid + c * L, 0.12, q * W * (dry ? 1.25 : 1) + (dry ? Math.sign(lean) * -0.4 : 0), true);
  }), [0, 1, 0], dry ? SHADOW : rippleOf(water));
  if (floor.length) S.fan(floor.map(([px, pz]) => at(px * 0.92 + (floor[0][0] + floor[floor.length / 2 - 1][0]) * 0.04, 0.22, pz * 0.9)), [0, 1, 0], PAINT.deck[k % 2], 0.8);
  const flat = N - 2 + Math.max(0, floor.length - 2);
  yield;
  const ship = S.finish({ type: 'ship' });
  // a sail is one cloth under one light, not a field of facets
  const sums = {}, N3 = ship.normals;
  const side = (f, m) => (N3[f * 9] * m[0] + N3[f * 9 + 1] * m[1] + N3[f * 9 + 2] * m[2] < 0 ? -1 : 1);
  const sails = (!rig || rig === 'set' ? shape.part : []).map((q, f) => (q === 'sail' ? f : -1)).filter((f) => f >= 0 && ship.triangles - flat === shape.part.length);
  for (const f of sails) { const m = (sums.m ??= [N3[f * 9], N3[f * 9 + 1], N3[f * 9 + 2]]), g = side(f, m); for (let j = 0; j < 3; j++) m[j] += g * N3[f * 9 + j]; }
  if (sums.m) {
    const m = sums.m, l = Math.hypot(...m) || 1;
    for (const f of sails) { const g = side(f, m); for (let v = 0; v < 3; v++) for (let j = 0; j < 3; j++) N3[f * 9 + v * 3 + j] = (g * m[j]) / l; }
  }
  return ship;
}

/** Triangles to a mesh of ships, some 2 MB: Hormuz's 56 ships in one mesh of 15 MB went to the graphics chip in one frame (Mac, check 48). */
const SHARE = 24000;
/** Built ships in groups of at most `most` triangles, in their order; one that has more goes alone. */
export function sharesOf(built, most = SHARE) {
  const out = [];
  let n = Infinity;
  for (const h of built) { if (n + h.triangles > most) { out.push([]); n = 0; } out.at(-1).push(h); n += h.triangles; }
  return out;
}

/**
 * A town's ships worked out: their mesh and pen lines as plain arrays (a worker's part, or done here a few ms at a time).
 * @param {Array<{model: string, at: number[], bearing: number, size?: number[], rig?: string}>} ships
 * @param {{local: (at: number[]) => number[], base: number, levelAt?: (lng: number, lat: number) => number|null}} where levelAt: metres of
 *   elevation of the ground or water; base: the elevation of the scene's zero
 * @returns {Promise<{meshes: object[], segs: Float32Array}|null>} meshes: a fleet in parts (SHARE), each with the sphere that holds it; null: none; a model that does not come is left out
 */
export async function shipsWork(ships, { local, base, levelAt = () => 0 }) {
  const built = [];
  for (const [k, s] of ships.entries()) {
    let shape;
    try { shape = await shapeOf(s.model); } catch (_) { console.warn('[city] ship left out', s.model); continue; }
    // rivers are drawn on the hills: the highest of bow, middle and stern, so no hull is under the painted water
    const b = ((s.bearing ?? 0) * Math.PI) / 180, r = shape.length * (s.size?.[0] ?? 1) * 0.35;
    const levels = [-r, 0, r].map((d) => levelAt(s.at[0] + (Math.sin(b) * d) / (111320 * Math.cos((s.at[1] * Math.PI) / 180)), s.at[1] + (Math.cos(b) * d) / 110574)).filter(Number.isFinite);
    built.push(await paced(placeShipSteps(shape, s.model, local(s.at), Math.max(0, ...levels) - base, s.bearing ?? 0, k, { size: s.size ?? LIKE[k % LIKE.length], rig: s.rig, dry: s.dry, water: s.water })));
  }
  if (!built.length) return null;
  const meshes = [];
  for (const h of sharesOf(built)) { const g = packHouses(h); g.computeBoundingSphere(); meshes.push(geometryData(g)); }
  return { meshes, segs: Float32Array.from(built.flatMap((h) => h.edges.map((e) => [e[0], e[1], e[2], e[3], e[4], e[5], INK_WEIGHTS[e[6]] ?? 0.4])).flat()) };
}

/**
 * Put a town's ships on its water. Resolves when they are in.
 * @param {THREE.Group} group the town (buildStreetScene)
 * @param {Array} ships @param {(lng: number, lat: number) => number|null} levelAt as in shipsWork
 * @param {(base: number) => Promise<object|null>} [ask] the worker's shipsWork; refused, it is done here
 */
export async function addShips(group, ships, levelAt = () => 0, ask = null) {
  if (!ships?.length) return null;
  const { local, uniforms, baseElevation: base } = group.userData, here = () => shipsWork(ships, { local, base, levelAt });
  const made = await (ask ? ask(base).catch(here) : here());
  if (!made) return null;
  // no masonry on them: sails showed the town's stone courses and bare patches (the same shader, so nothing more to build)
  const none = () => ({ value: new THREE.Vector4(0, 0, 0, 0) });   // (its own start is 0, 0, 0, 1)
  const paint = createWashMaterial({ ...uniforms, uDetail: none(), uCourse: none(), uPutlog: { value: 0 } });
  const parts = made.meshes.map((m) => { const mesh = new THREE.Mesh(geometryFrom(m), paint); mesh.name = 'ships'; return mesh; });
  const ink = createInkMesh(made.segs, uniforms);
  ink.name = 'ink-ships';
  const holder = new THREE.Group();
  holder.name = 'fleet';
  holder.add(...parts, ink);
  for (const o of holder.children) o.frustumCulled = false;
  group.add(holder);
  return holder;
}

/** The makers of the ships in use, for the map's credit line. */
export const shipCredit = (credits, used) => {
  const names = [...new Set((credits?.ships ?? []).filter((s) => used.includes(s.file.replace('.glb', ''))).map((s) => `${s.title}: ${s.author} (${s.license.replace(/^CC-BY-/, 'CC BY ')})`))];
  return names.length ? `Ships, made low poly: ${names.join(', ')}` : '';
};
