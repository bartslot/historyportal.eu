import * as THREE from 'three';

// Shared by the piece generators: a tiny triangle-soup builder that fills the attributes the wash
// material reads (position, normal, color, height, mat, ruv), and the instance record every piece uses.
//
// A piece is made once (a small BufferGeometry in metres, in its own frame) and placed by code: one
// InstancedMesh per piece type, one record per placement. Record = 4x4 matrix (column-major, as three)
// followed by a linear RGB colour that multiplies the piece's own vertex colours.

/** Floats per instance record: 16 for the matrix, 3 for the colour. */
export const RECORD = 19;

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/**
 * @param {number} mat value of the `mat` attribute for every vertex (wash-material.js MAT)
 * @returns {{tri: Function, quad: Function, finish: () => THREE.BufferGeometry, count: () => number}}
 *   tri(a, b, c, hint, shadeOfGrey = 1, uv?) winds the triangle so its normal agrees with `hint`; shadeOfGrey may be
 *   one per corner [a, b, c].
 */
export function soup(mat = 0) {
  const pos = [], nor = [], col = [], ruv = [];
  let tris = 0;
  const tri = (a, b, c, hint, grey = 1, uv = null) => {
    let n = cross(sub(b, a), sub(c, a));
    let [ua, ub, uc] = uv ?? [[0, 0], [0, 0], [0, 0]];
    const swapped = dot(n, hint) < 0;
    if (swapped) { [b, c] = [c, b]; [ub, uc] = [uc, ub]; n = n.map((v) => -v); }
    const l = Math.hypot(...n);
    if (l < 1e-12) return;
    let [ga, gb, gc] = Array.isArray(grey) ? grey : [grey, grey, grey];
    if (swapped) [gb, gc] = [gc, gb];
    for (const [p, t, g] of [[a, ua, ga], [b, ub, gb], [c, uc, gc]]) {
      pos.push(p[0], p[1], p[2]);
      nor.push(n[0] / l, n[1] / l, n[2] / l);
      col.push(g, g, g);
      ruv.push(t[0], t[1]);
    }
    tris++;
  };
  const quad = (a, b, c, d, hint, grey = 1, uv = null) => {
    tri(a, b, c, hint, grey, uv && [uv[0], uv[1], uv[2]]);
    tri(a, c, d, hint, grey, uv && [uv[0], uv[2], uv[3]]);
  };
  const finish = () => {
    const g = new THREE.BufferGeometry();
    const n = pos.length / 3;
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nor), 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(col), 3));
    g.setAttribute('height', new THREE.BufferAttribute(new Float32Array(n).fill(10), 1));   // no pooling on a piece
    g.setAttribute('mat', new THREE.BufferAttribute(new Float32Array(n).fill(mat), 1));
    g.setAttribute('ruv', new THREE.BufferAttribute(new Float32Array(ruv), 2));
    g.userData.triangles = tris;
    return g;
  };
  return { tri, quad, finish, count: () => tris };
}

/**
 * Append one instance record: a frame (origin and three axes, already scaled) and a colour.
 * @param {number[]} out flat array of records
 * @param {number[]} o origin
 * @param {number[]} x @param {number[]} y @param {number[]} z axes, scaled
 * @param {{r:number, g:number, b:number}} colour linear
 */
export function place(out, o, x, y, z, colour) {
  out.push(x[0], x[1], x[2], 0, y[0], y[1], y[2], 0, z[0], z[1], z[2], 0, o[0], o[1], o[2], 1, colour.r, colour.g, colour.b);
}

/**
 * One InstancedMesh for a piece, with room for `capacity` placements. fill(records) copies a flat array
 * of records in and sets the count; nothing is allocated after the first frame unless the pool grows.
 * @param {THREE.BufferGeometry} geometry
 * @param {THREE.Material} material the wash
 * @param {string} name
 * @param {number} [capacity]
 */
export function createPiecePool(geometry, material, name, capacity = 256) {
  let mesh = null;
  const holder = new THREE.Group();
  holder.name = `piece-${name}`;
  const make = (cap) => {
    if (mesh) { holder.remove(mesh); mesh.dispose(); }
    mesh = new THREE.InstancedMesh(geometry, material, cap);
    mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3);
    mesh.frustumCulled = false;
    mesh.name = name;
    mesh.count = 0;
    mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1);   // to sort by; never culled: three.js would go by every placement for it
    holder.add(mesh);
  };
  make(capacity);
  return {
    object: holder,
    get mesh() { return mesh; },
    get count() { return mesh.count; },
    triangles: () => mesh.count * (geometry.userData.triangles ?? 0),
    /** @param {ArrayLike<number>[]} lists flat record arrays to draw, in order  @param {number[]|null} codes per list: whether its things come or go (lod-fade.js) */
    fill(lists, codes = null) {
      let n = 0;
      for (const l of lists) n += l.length / RECORD;
      if (n > mesh.instanceMatrix.count) make(Math.ceil(n * 1.3));
      const m = mesh.instanceMatrix.array, c = mesh.instanceColor.array;
      let i = 0, at = 0;
      for (const l of lists) {
        const code = codes ? codes[at++] : 0;
        for (let k = 0; k < l.length; k += RECORD, i++) {
          for (let j = 0; j < 16; j++) m[i * 16 + j] = l[k + j];
          if (code) m[i * 16 + 15] = code;
          c[i * 3] = l[k + 16]; c[i * 3 + 1] = l[k + 17]; c[i * 3 + 2] = l[k + 18];
        }
      }
      if (n) mesh.boundingSphere.center.set(m[12], m[13], m[14]);
      mesh.count = n;
      mesh.visible = n > 0;
      mesh.instanceMatrix.needsUpdate = true;
      mesh.instanceColor.needsUpdate = true;
    },
    dispose() { mesh.dispose(); geometry.dispose(); },
  };
}
