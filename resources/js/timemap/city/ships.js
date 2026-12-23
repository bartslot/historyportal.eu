import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { createWashMaterial } from './wash-material.js';
import { createInkMesh } from './ink-lines.js';
import { INK_WEIGHTS } from './palette.js';
import { createSolid } from './solid.js';
import { packHouses } from './street-scene.js';

// The ships on a town's water (landmarks.json cities[].ships: {model, at: [lng, lat], bearing}). The models are existing ones
// (public/timemap/assets/ships, credits.json), low poly, bow at +X, waterline at y = 0, with the materials hull, deck, sail
// and rope. Here they are painted by those names in the town's own wash and ink and merged: one mesh and one ink for a town.

export const SHIPS_URL = '/timemap/assets/ships';

/** A few paints per part, so two boats side by side differ. */
const PAINT = {
  hull: ['#8a5f42', '#6f4d3a', '#9a6a45', '#7a4a3c'],
  deck: ['#d9b98a', '#cfae7e'],
  sail: ['#f7eed9', '#f3dcb4', '#e2ab84', '#f7eed9'],
  rope: ['#7d6650'],
};
/** Venice in 1500: gondolas were painted in every colour; the law that made them black came later in that century. */
const BRIGHT = { gondola: ['#8c3b34', '#4f6f86', '#5d4636', '#7d7a43', '#9c5a35'] };
const RIPPLE = '#5a9cae';
const EDGE_ANGLE = 38;

const shapes = new Map();   // model -> Promise<{tris: Float32Array, part: string[], edges: Float32Array, length, width}>

/** A ship's triangles in metres, each with its part, and the edges worth a line. */
export function shipShape(scene) {
  scene.updateMatrixWorld(true);
  const pos = [], part = [], edges = [];
  const box = new THREE.Box3().setFromObject(scene), size = box.getSize(new THREE.Vector3());
  const least = size.x / 45;
  scene.traverse((o) => {
    if (!o.isMesh) return;
    const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(o.matrixWorld);
    const name = Object.keys(PAINT).find((k) => String(o.material?.name || o.name).toLowerCase().includes(k)) ?? 'hull';
    const p = g.attributes.position.array;
    for (let i = 0; i < p.length; i++) pos.push(p[i]);
    for (let i = 0; i < p.length / 9; i++) part.push(name);
    if (name === 'rope') return;
    const e = new THREE.EdgesGeometry(g, EDGE_ANGLE).attributes.position.array;
    for (let i = 0; i < e.length; i += 6) if (Math.hypot(e[i] - e[i + 3], e[i + 1] - e[i + 4], e[i + 2] - e[i + 5]) >= least) for (let j = 0; j < 6; j++) edges.push(e[i + j]);
  });
  return { tris: Float32Array.from(pos), part, edges: Float32Array.from(edges), length: size.x, width: size.z, mid: (box.min.x + box.max.x) / 2 };
}

const shapeOf = (model) => {
  if (!shapes.has(model)) shapes.set(model, new GLTFLoader().loadAsync(`${SHIPS_URL}/${model}.glb`).then((g) => shipShape(g.scene)));
  return shapes.get(model);
};

/** The hull cut level at height y, as [x, z] round the boat: the floor of an open boat, so no water shows inside it. */
export function hullSection({ tris, part, length, mid }, y = 0.22, bins = 12) {
  const half = new Array(bins).fill(0), from = mid - length / 2, step = length / bins;
  for (let i = 0, f = 0; i < tris.length; i += 9, f++) {
    if (part[f] !== 'hull') continue;
    for (let j = 0; j < 3; j++) {
      const a = i + j * 3, b = i + ((j + 1) % 3) * 3;
      if ((tris[a + 1] > y) === (tris[b + 1] > y)) continue;
      const t = (y - tris[a + 1]) / (tris[b + 1] - tris[a + 1]), x = tris[a] + t * (tris[b] - tris[a]), z = tris[a + 2] + t * (tris[b + 2] - tris[a + 2]);
      const k = Math.min(bins - 1, Math.max(0, Math.floor((x - from) / step)));
      half[k] = Math.max(half[k], Math.abs(z));
    }
  }
  const used = half.map((h, k) => [from + (k + 0.5) * step, h]).filter(([, h]) => h > 0.05);
  return used.length < 3 ? [] : [...used, ...used.slice().reverse().map(([x, h]) => [x, -h])];
}

/** One ship on the water at [x, z] (local metres), its waterline at y; the record buildHouse gives. */
export function placeShip(shape, model, [x, z], y, bearing, k = 0) {
  const S = createSolid(y, { skirt: 0 });
  const b = (bearing * Math.PI) / 180, fx = Math.sin(b), fz = -Math.cos(b);   // the bow's way
  const at = (px, py, pz) => [x + px * fx - pz * fz, y + py, z + px * fz + pz * fx];
  const colour = (part) => { const list = (part === 'hull' && BRIGHT[model]) || PAINT[part]; return list[k % list.length]; };
  const t = shape.tris;
  for (let i = 0, f = 0; i < t.length; i += 9, f++) {
    const p = at(t[i], t[i + 1], t[i + 2]), q = at(t[i + 3], t[i + 4], t[i + 5]), r = at(t[i + 6], t[i + 7], t[i + 8]);
    const u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]];
    S.tri(p, q, r, [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], colour(shape.part[f]));
  }
  const e = shape.edges;
  for (let i = 0; i < e.length; i += 6) if (e[i + 1] > 0 || e[i + 4] > 0) S.ink(at(e[i], e[i + 1], e[i + 2]), at(e[i + 3], e[i + 4], e[i + 5]), 'fine');
  // the dark of the water round the hull, so the ship lies in it
  const N = 14, L = shape.length * 0.54, W = Math.min(shape.width, shape.length * 0.24) * 0.5 + 0.5;
  S.fan(Array.from({ length: N }, (_, i) => at(shape.mid + Math.cos((i / N) * 2 * Math.PI) * L, 0.12, Math.sin((i / N) * 2 * Math.PI) * W)), [0, 1, 0], RIPPLE);
  const floor = (shape.floor ??= hullSection(shape));
  if (floor.length) S.fan(floor.map(([px, pz]) => at(px, 0.22, pz * 0.97)), [0, 1, 0], PAINT.deck[k % 2], 0.8);
  const flat = N - 2 + Math.max(0, floor.length - 2);
  const ship = S.finish({ type: 'ship' });
  // a sail is one cloth under one light, not a field of facets
  const sums = {}, N3 = ship.normals;
  const side = (f, m) => (N3[f * 9] * m[0] + N3[f * 9 + 1] * m[1] + N3[f * 9 + 2] * m[2] < 0 ? -1 : 1);
  const sails = shape.part.map((q, f) => (q === 'sail' ? f : -1)).filter((f) => f >= 0 && ship.triangles - flat === shape.part.length);
  for (const f of sails) { const m = (sums.m ??= [N3[f * 9], N3[f * 9 + 1], N3[f * 9 + 2]]), g = side(f, m); for (let j = 0; j < 3; j++) m[j] += g * N3[f * 9 + j]; }
  if (sums.m) {
    const m = sums.m, l = Math.hypot(...m) || 1;
    for (const f of sails) { const g = side(f, m); for (let v = 0; v < 3; v++) for (let j = 0; j < 3; j++) N3[f * 9 + v * 3 + j] = (g * m[j]) / l; }
  }
  return ship;
}

/**
 * Put a town's ships on its water. Resolves when they are in; a model that does not come is left out.
 * @param {THREE.Group} group the town (buildStreetScene)
 * @param {Array<{model: string, at: number[], bearing: number}>} ships
 * @param {(lng: number, lat: number) => number|null} levelAt metres of elevation of the ground or water
 */
export async function addShips(group, ships, levelAt = () => 0) {
  if (!ships?.length) return null;
  const { local, uniforms, baseElevation } = group.userData;
  const built = [];
  for (const [k, s] of ships.entries()) {
    let shape;
    try { shape = await shapeOf(s.model); } catch (_) { console.warn('[city] ship left out', s.model); continue; }
    // rivers are drawn on the hills: the highest of bow, middle and stern, so no hull is under the painted water
    const b = ((s.bearing ?? 0) * Math.PI) / 180, r = shape.length * 0.35;
    const levels = [-r, 0, r].map((d) => levelAt(s.at[0] + (Math.sin(b) * d) / (111320 * Math.cos((s.at[1] * Math.PI) / 180)), s.at[1] + (Math.cos(b) * d) / 110574)).filter(Number.isFinite);
    built.push(placeShip(shape, s.model, local(s.at), Math.max(0, ...levels) - baseElevation, s.bearing ?? 0, k));
  }
  if (!built.length) return null;
  const mesh = new THREE.Mesh(packHouses(built), createWashMaterial(uniforms));
  mesh.name = 'ships';
  const segs = built.flatMap((h) => h.edges.map((e) => [e[0], e[1], e[2], e[3], e[4], e[5], INK_WEIGHTS[e[6]] ?? 0.4])).flat();
  const ink = createInkMesh(Float32Array.from(segs), uniforms);
  ink.name = 'ink-ships';
  const holder = new THREE.Group();
  holder.name = 'fleet';
  holder.add(mesh, ink);
  for (const o of holder.children) o.frustumCulled = false;
  group.add(holder);
  return holder;
}

/** The makers of the ships in use, for the map's credit line. */
export const shipCredit = (credits, used) => {
  const names = [...new Set((credits?.ships ?? []).filter((s) => used.includes(s.file.replace('.glb', ''))).map((s) => `${s.title}: ${s.author} (${s.license.replace(/^CC-BY-/, 'CC BY ')})`))];
  return names.length ? `Ships, made low poly: ${names.join(', ')}` : '';
};
