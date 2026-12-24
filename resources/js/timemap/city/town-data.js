// A geometry as plain arrays and back, for what a worker makes (town-work.js) and the page draws.
import * as THREE from 'three';

/** Its attributes, index, numbers and the sphere and box that hold it (if they were worked out): all of it can be posted. */
export function geometryData(g) {
  const s = g.boundingSphere, b = g.boundingBox;
  return {
    attributes: Object.fromEntries(Object.entries(g.attributes).map(([k, a]) => [k, { array: a.array, size: a.itemSize, normalized: a.normalized }])),
    index: g.index?.array ?? null, triangles: g.userData.triangles, sphere: s ? [s.center.x, s.center.y, s.center.z, s.radius] : null,
    box: b ? [...b.min.toArray(), ...b.max.toArray()] : null,
  };
}
export function geometryFrom(d) {
  const g = new THREE.BufferGeometry();
  for (const [k, a] of Object.entries(d.attributes)) g.setAttribute(k, new THREE.BufferAttribute(a.array, a.size, a.normalized));
  if (d.index) g.setIndex(new THREE.BufferAttribute(d.index, 1));
  if (d.sphere) g.boundingSphere = new THREE.Sphere(new THREE.Vector3(d.sphere[0], d.sphere[1], d.sphere[2]), d.sphere[3]);
  if (d.box) g.boundingBox = new THREE.Box3(new THREE.Vector3(...d.box.slice(0, 3)), new THREE.Vector3(...d.box.slice(3)));
  g.userData.triangles = d.triangles;
  return g;
}

/** Every buffer in a value, once: what postMessage may hand over instead of copy. */
export function buffersIn(value, out = new Set()) {
  if (ArrayBuffer.isView(value)) out.add(value.buffer);
  else if (Array.isArray(value)) { if (typeof value[0] !== 'number') for (const v of value) buffersIn(v, out); }
  else if (value && typeof value === 'object') for (const v of Object.values(value)) buffersIn(v, out);
  return out;
}
