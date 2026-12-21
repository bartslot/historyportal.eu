import * as THREE from 'three';
import { TREE_CROWN, TREE_TRUNK } from './palette.js';
import { createCityUniforms, createWashMaterial } from './wash-material.js';
import { seeded } from './house-kit.js';

// Low-poly trees of the Roman street, shown until the kit is in (then the drawn plants of foliage.js take over): the umbrella pine (flat wide crown on a tall bare trunk) and
// the cypress (tall narrow spindle). Unit height 1 (y 0..1); an instance scales by height_m.
// Three crown variants per species, each its own geometry and its own InstancedMesh (up to six draw
// calls), so only the crowns that show are submitted. No ink, wash colours.

const NOMINAL_M = 14;   // heights fed to the wash for pooling assume a tree about this tall

/** Triangles of one variant of a species, for the stats. */
export const TREE_TRIANGLES = { pine: 0, cypress: 0 };

function builder() {
  const pos = [], nor = [], col = [], hgt = [], vid = [];
  let tris = 0;
  const tri = (a, b, c, colour, id, hint) => {
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    let nr = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    if (nr[0] * hint[0] + nr[1] * hint[1] + nr[2] * hint[2] < 0) { [b, c] = [c, b]; nr = nr.map((x) => -x); }
    const l = Math.hypot(...nr) || 1;
    for (const p of [a, b, c]) {
      pos.push(...p); nor.push(nr[0] / l, nr[1] / l, nr[2] / l);
      col.push(colour.r, colour.g, colour.b); hgt.push(p[1] * NOMINAL_M); vid.push(id);
    }
    tris++;
  };
  // a band between two rings of equal vertex count
  const band = (r0, r1, colour, id) => {
    const n = r0.length;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const mid = [(r0[i][0] + r1[j][0]) / 2, 0, (r0[i][2] + r1[j][2]) / 2];
      tri(r0[i], r0[j], r1[j], colour, id, mid);
      tri(r0[i], r1[j], r1[i], colour, id, mid);
    }
  };
  const ring = (n, r, y, phase, jitter, rand) =>
    Array.from({ length: n }, (_, i) => {
      const a = phase + (i / n) * Math.PI * 2;
      const rr = r * (1 + (rand() - 0.5) * jitter);
      return [Math.cos(a) * rr, y, Math.sin(a) * rr];
    });
  const fan = (ringPts, apex, colour, id) => {
    const n = ringPts.length;
    for (let i = 0; i < n; i++) tri(ringPts[i], ringPts[(i + 1) % n], apex, colour, id, [apex[0] - ringPts[i][0], apex[1] - ringPts[i][1], apex[2] - ringPts[i][2]]);
  };
  const finish = () => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nor), 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(col), 3));
    g.setAttribute('height', new THREE.BufferAttribute(new Float32Array(hgt), 1));
    g.setAttribute('vid', new THREE.BufferAttribute(new Float32Array(vid), 1));
    return { geometry: g, triangles: tris };
  };
  return { tri, band, ring, fan, finish, count: () => tris };
}

/** Add one crown variant of a species to a builder. */
function addVariant(b, species, variant) {
  const rand = seeded(1000 + variant * 77 + (species === 'pine' ? 0 : 500));
  const crown = new THREE.Color(TREE_CROWN[variant % TREE_CROWN.length]);
  const crownLit = crown.clone().multiplyScalar(1.08);
  const trunk = new THREE.Color(TREE_TRUNK);
  if (species === 'pine') {
    const spread = [0.34, 0.42, 0.29][variant % 3];       // crown radius / height
    const lift = [0.74, 0.7, 0.8][variant % 3];           // where the crown starts
    const t0 = b.ring(5, 0.035, 0, 0, 0, rand), t1 = b.ring(5, 0.022, lift, 0, 0, rand);
    b.band(t0, t1, trunk, variant);                        // 10 triangles
    const under = b.ring(8, spread * 0.55, lift + 0.01, 0.2, 0.25, rand);
    const mid = b.ring(8, spread, lift + 0.07, 0.2, 0.3, rand);
    const top = b.ring(8, spread * 0.62, lift + 0.12 + variant * 0.01, 0.2, 0.25, rand);
    b.fan(under, [0, lift - 0.03, 0], crown, variant);     // underside, 8
    b.band(under, mid, crown, variant);                    // 16
    b.band(mid, top, crownLit, variant);                   // 16
    b.fan(top, [0, lift + 0.15 + variant * 0.01, 0], crownLit, variant);   // 8
  } else {
    const w = [0.07, 0.085, 0.06][variant % 3];           // body radius / height
    const rs = [0.5, 0.85, 1.0, 0.7, 0.3];
    const ys = [0.03, 0.2, 0.45, 0.72, 0.9];
    const rings = rs.map((r, i) => b.ring(6, w * r * (1 + (variant - 1) * 0.06), ys[i], i * 0.3 + variant, 0.18, rand));
    b.fan(rings[0], [0, 0, 0], trunk, variant);            // base, 6
    for (let i = 0; i < rings.length - 1; i++) b.band(rings[i], rings[i + 1], i < 1 ? trunk : crown, variant);   // 4 x 12
    b.fan(rings[rings.length - 1], [0, 1, 0], crownLit, variant);   // tip, 6
  }
}

/**
 * Geometry for one species. With `variant` (0..2) only that crown; without, all three in one buffer
 * (vertex attribute `vid` tells them apart). `triangles` is per variant either way.
 * @param {'pine'|'cypress'} species
 * @param {number} [variant]
 */
export function buildTreeGeometry(species, variant) {
  const b = builder();
  const list = Number.isInteger(variant) ? [variant] : [0, 1, 2];
  for (const v of list) addVariant(b, species, v);
  const { geometry, triangles } = b.finish();
  if (list.length === 1) geometry.deleteAttribute('vid');
  return { geometry, triangles: triangles / list.length };
}

/**
 * One InstancedMesh per species and crown variant that occurs, from tree records placed in local metres.
 * @param {Array<{x:number, y:number, z:number, species:string, height_m:number, variant?:number, rot?:number}>} trees
 * @param {ReturnType<typeof createCityUniforms>} uniforms shared with houses and ink
 * @returns {{meshes: THREE.InstancedMesh[], triangles: number}}
 */
export function createTreeMeshes(trees, uniforms = createCityUniforms()) {
  const material = createWashMaterial(uniforms);
  const meshes = [];
  let triangles = 0;
  for (const [species, variant] of [['pine', 0], ['pine', 1], ['pine', 2], ['cypress', 0], ['cypress', 1], ['cypress', 2]]) {
    const list = trees.filter((t) => (t.species === 'cypress' ? 'cypress' : 'pine') === species && (t.variant ?? 0) % 3 === variant);
    if (!list.length) continue;
    const { geometry, triangles: per } = buildTreeGeometry(species, variant);
    const mesh = new THREE.InstancedMesh(geometry, material, list.length);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
    const up = new THREE.Vector3(0, 1, 0);
    list.forEach((t, i) => {
      const h = Math.max(1, t.height_m || 10);
      q.setFromAxisAngle(up, t.rot ?? (i * 2.399963));
      m.compose(p.set(t.x, t.y, t.z), q, s.set(h, h, h));
      mesh.setMatrixAt(i, m);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.frustumCulled = false;
    mesh.name = `trees-${species}-${variant}`;
    meshes.push(mesh);
    triangles += per * list.length;
  }
  return { meshes, triangles };
}
