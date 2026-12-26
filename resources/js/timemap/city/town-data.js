// A geometry as plain arrays and back, for what a worker makes (town-work.js) and the page draws.
import * as THREE from 'three';

/** Its attributes, index, numbers and the sphere and box that hold it (if they were worked out): all of it can be posted. */
export function geometryData(g) {
  const s = g.boundingSphere, b = g.boundingBox;
  return {
    attributes: Object.fromEntries(Object.entries(g.attributes).map(([k, a]) => [k, { array: a.array, size: a.itemSize, normalized: a.normalized, ...(a.isInterleavedBufferAttribute && { stride: a.data.stride, offset: a.offset }) }])),
    index: g.index?.array ?? null, triangles: g.userData.triangles, sphere: s ? [s.center.x, s.center.y, s.center.z, s.radius] : null,
    box: b ? [...b.min.toArray(), ...b.max.toArray()] : null,
  };
}
export function geometryFrom(d) {
  const g = new THREE.BufferGeometry();
  const shared = new Map();   // two values in one array stay one buffer
  for (const [k, a] of Object.entries(d.attributes)) {
    if (a.stride && !shared.has(a.array)) shared.set(a.array, new THREE.InterleavedBuffer(a.array, a.stride));
    g.setAttribute(k, a.stride ? new THREE.InterleavedBufferAttribute(shared.get(a.array), a.size, a.offset, a.normalized) : new THREE.BufferAttribute(a.array, a.size, a.normalized));
  }
  if (d.index) g.setIndex(new THREE.BufferAttribute(d.index, 1));
  if (d.sphere) g.boundingSphere = new THREE.Sphere(new THREE.Vector3(d.sphere[0], d.sphere[1], d.sphere[2]), d.sphere[3]);
  if (d.box) g.boundingBox = new THREE.Box3(new THREE.Vector3(...d.box.slice(0, 3)), new THREE.Vector3(...d.box.slice(3)));
  g.userData.triangles = d.triangles;
  return g;
}

/** Lists longer than this are posted in pieces: a message is unpacked in one go, and Paris's 3700 plots stopped the picture for a twentieth
 *  of a second (what is in arrays of numbers is handed over, and costs nothing). */
const PIECE = 300;
const LONG = [['lots'], ['far', 'blocks']];
/** @returns {{rest: object, pieces: Array<{at: number, items: Array}>}} a town's arrays with its long lists taken out, and those in pieces */
export function inPieces(made) {
  const pieces = [];
  let rest = made;
  LONG.forEach(([k, deeper], at) => {
    const list = deeper ? rest?.[k]?.[deeper] : rest?.[k];
    if (!Array.isArray(list) || list.length <= PIECE) return;
    for (let i = 0; i < list.length; i += PIECE) pieces.push({ at, items: list.slice(i, i + PIECE) });
    rest = { ...rest, [k]: deeper ? { ...rest[k], [deeper]: [] } : [] };
  });
  return { rest, pieces };
}
/** And together again. */
export function fromPieces(rest, pieces) {
  for (const { at, items } of pieces) { const [k, deeper] = LONG[at], list = deeper ? rest[k][deeper] : rest[k]; for (const x of items) list.push(x); }
  return rest;
}

/** Every buffer in a value, once: what postMessage may hand over instead of copy. */
export function buffersIn(value, out = new Set()) {
  if (ArrayBuffer.isView(value)) out.add(value.buffer);
  else if (Array.isArray(value)) { if (typeof value[0] !== 'number') for (const v of value) buffersIn(v, out); }
  else if (value && typeof value === 'object') for (const v of Object.values(value)) buffersIn(v, out);
  return out;
}

/** The pen lines of the tiles, each on its own, as two lists: the fronts' and the yards'. */
export const inkTogether = (inked) => {
  const list = (back) => {
    const from = inked.filter((t) => (t.prefix === 'back-houses') === back), n = from.reduce((s, t) => s + t.hids.length, 0);
    const segs = new Float32Array(n * 7), hids = new Float32Array(n), ways = new Uint32Array(n);
    let e = 0;
    for (const t of from) { segs.set(t.segs, e * 7); hids.set(t.hids, e); ways.set(t.ways, e); e += t.hids.length; }
    return { segs, hids, ways };
  };
  return { front: list(false), backs: list(true) };
};

/** One town of what several worked out (town-work.js share): all but the houses, and what each of the others made. */
export function joinShares({ inked, ...rest }, others) {
  const all = [{ ...rest, inked }, ...others.filter((o) => o.tiles)], by = (a, b) => a.at - b.at, shrubs = [], ground = others.find((o) => !o.tiles);
  for (const o of all) o.shrubs.forEach((s, i) => { shrubs[i] = s; });
  return { ...rest, ...ground, shrubs, tiles: all.flatMap((o) => o.tiles).sort(by), ink: inkTogether(all.flatMap((o) => o.inked).sort(by)) };
}
