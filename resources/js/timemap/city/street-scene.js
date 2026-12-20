import * as THREE from 'three';
import { buildHouse, seeded, lotMetrics } from './house-kit.js';
import { createCityUniforms, createWashMaterial, RUV_Q } from './wash-material.js';
import { createInkMesh } from './ink-lines.js';
import { createTreeMeshes } from './trees.js';
import { INK_WEIGHTS } from './palette.js';
import { createPiecePool } from './pieces/geometry.js';
import { eaveUnitGeometry, imbrexGeometry, antefixGeometry } from './pieces/roofs.js';
import { boxGeometry } from './pieces/facades.js';

// The generated district as a three.js group: every house of the plan in one far mesh (detail 0), and a
// NEAR RING round the eye in which the same houses are rebuilt in detail 1 (recessed windows) and dressed
// with the instanced kit: eave units, cover tiles, antefixes, and the box that shutters, sills and
// balconies are made of. A house is drawn by exactly one of the two: the far mesh and its ink skip the
// houses flagged in a one-row texture (uNearFlags), so there is no overlap and nothing to sort.

/** Houses within this many metres of the ring's focus are built in detail. */
export const NEAR_RADIUS = 120;
/** Inside this the eaves get their units too. */
export const EAVE_RADIUS = 80;
/** The ring is refilled when its focus has moved this far. */
export const NEAR_STEP = 40;
/** The focus lies at most this far in front of the eye, on the ground. */
export const NEAR_AHEAD = 70;
const CACHE_MAX = 600;
/** The far houses are cut into square tiles this wide; a tile outside the view is not submitted. */
export const TILE_M = 300;

/** Bytes per vertex of the packed house mesh. */
export const VERTEX_BYTES = 12 + 3 + 3 + 4 + 1 + 1 + 4 + 2;

const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);

/**
 * Merge built houses into one packed, unindexed geometry: positions as floats, normals and colours as
 * bytes, roof coordinates as 16-bit 1/64 m, and (with `ids`) the house index per vertex.
 * @param {Array} houses results of buildHouse
 * @param {number[]|null} ids house index for each entry of `houses`, or null for no `hid` attribute
 */
export function packHouses(houses, ids = null) {
  let n = 0;
  for (const h of houses) n += h.triangles * 3;
  const position = new Float32Array(n * 3), normal = new Int8Array(n * 3), color = new Uint8Array(n * 3);
  const height = new Float32Array(n), shade = new Uint8Array(n), mat = new Uint8Array(n), ruv = new Int16Array(n * 2);
  const hid = ids ? new Uint16Array(n) : null;
  let v = 0;
  houses.forEach((h, k) => {
    const c = h.triangles * 3;
    position.set(h.positions, v * 3);
    height.set(h.heights, v);
    for (let i = 0; i < c * 3; i++) {
      normal[v * 3 + i] = Math.round(h.normals[i] * 127);
      color[v * 3 + i] = Math.round(clamp01(h.colors[i]) * 255);
    }
    for (let i = 0; i < c; i++) {
      shade[v + i] = Math.round(clamp01(h.shades[i]) * 255);
      mat[v + i] = h.mats[i];
      ruv[(v + i) * 2] = Math.max(-32767, Math.min(32767, Math.round(h.ruvs[i * 2] * RUV_Q)));
      ruv[(v + i) * 2 + 1] = Math.max(-32767, Math.min(32767, Math.round(h.ruvs[i * 2 + 1] * RUV_Q)));
      if (hid) hid[v + i] = ids[k];
    }
    v += c;
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(position, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(normal, 3, true));
  g.setAttribute('color', new THREE.BufferAttribute(color, 3, true));
  g.setAttribute('height', new THREE.BufferAttribute(height, 1));
  g.setAttribute('shade', new THREE.BufferAttribute(shade, 1, true));
  g.setAttribute('mat', new THREE.BufferAttribute(mat, 1));
  g.setAttribute('ruv', new THREE.BufferAttribute(ruv, 2));
  if (hid) g.setAttribute('hid', new THREE.BufferAttribute(hid, 1));
  g.userData.triangles = n / 3;
  return g;
}

const inkOf = (houses) => {
  let n = 0;
  for (const h of houses) n += h.edges.length;
  const out = new Float32Array(n * 7);
  let i = 0;
  for (const h of houses) {
    for (const e of h.edges) {
      out[i++] = e[0]; out[i++] = e[1]; out[i++] = e[2]; out[i++] = e[3]; out[i++] = e[4]; out[i++] = e[5];
      out[i++] = INK_WEIGHTS[e[6]] ?? 0.5;
    }
  }
  return out;
};

/**
 * Build the district from a city plan (public/map-cities/<city>/plan.json).
 *
 * The group is in local metres around `data.origin` (x east, y up, z south), with y = 0 at the ground
 * of the origin. Place it with modelMatrix([origin.lng, origin.lat], userData.baseElevation).
 * Each frame set userData.uniforms (wash-material.js) and call userData.updateNear with the eye.
 *
 * @param {{origin:[number,number], lots:Array, wall_shade?:Object, trees?:Array}} data
 * @param {(lng:number, lat:number) => number} groundAt metres of elevation
 * @param {{uniforms?: ReturnType<typeof createCityUniforms>}} [opts] uniforms to share with other things drawn in the same look
 * @returns {THREE.Group} userData: {uniforms, stats(), baseElevation, origin, updateNear(), local(), dispose()}
 */
export function buildStreetScene(data, groundAt = () => 0, opts = {}) {
  const [lng0, lat0] = data.origin;
  const kx = 111320 * Math.cos((lat0 * Math.PI) / 180);
  const ky = 110574;
  const local = ([lng, lat]) => [(lng - lng0) * kx, -(lat - lat0) * ky];
  const base = groundAt(lng0, lat0);

  // Every lot in local metres, with its ground height and its middle (what the near ring measures to).
  const lots = (data.lots ?? []).map((lot) => {
    const polygon = lot.polygon.map(local);
    const m = lotMetrics({ ...lot, polygon });
    return {
      lot: { ...lot, polygon, front: lot.front ? local(lot.front) : undefined },
      groundY: groundAt(...(lot.front ?? lot.polygon[0])) - base,
      shade: data.wall_shade?.[lot.id],
      cx: m.cx, cz: m.cz,
    };
  });
  const build = (i, detail, eaves) => {
    const l = lots[i];
    return buildHouse(l.lot, l.groundY, l.shade, seeded(l.lot.seed ?? 1), { detail, eaves });
  };

  const uniforms = opts.uniforms ?? createCityUniforms();
  const group = new THREE.Group();
  group.name = 'street-scene';
  const flags = new Uint8Array(Math.max(1, lots.length));
  const flagTex = new THREE.DataTexture(flags, flags.length, 1, THREE.RedFormat, THREE.UnsignedByteType);
  flagTex.magFilter = flagTex.minFilter = THREE.NearestFilter;
  flagTex.needsUpdate = true;
  uniforms.uNearFlags.value = flagTex;

  // ---- far: all houses, detail 0 ----------------------------------------------------------------------
  let farTriangles = 0, farEdges = 0, vertexBytes = 0;
  const tiles = [];
  const frustum = new THREE.Frustum(), sphere = new THREE.Sphere(), clip = new THREE.Matrix4();
  /**
   * Hide the far tiles that lie wholly outside the view. Only the four side planes are tested: the
   * map's near and far planes are not three's.
   * @param {THREE.Matrix4} projection the matrix the group is drawn with (clip from local metres)
   */
  const cull = (projection) => {
    clip.multiplyMatrices(projection, group.matrixWorld);
    frustum.setFromProjectionMatrix(clip);
    for (const t of tiles) {
      sphere.copy(t.geometry.boundingSphere);
      sphere.radius += 5;
      t.visible = [0, 1, 2, 3].every((k) => frustum.planes[k].distanceToPoint(sphere.center) >= -sphere.radius);
    }
  };
  const farMaterial = createWashMaterial(uniforms, { hideNear: true });
  const nearMaterial = createWashMaterial(uniforms);
  if (lots.length) {
    const houses = lots.map((_, i) => build(i, 0, false));
    // one mesh per tile of the town, each with the sphere that holds it (culled by hand in cull())
    const byTile = new Map();
    lots.forEach((l, i) => {
      const key = `${Math.floor(l.cx / TILE_M)},${Math.floor(l.cz / TILE_M)}`;
      if (!byTile.has(key)) byTile.set(key, []);
      byTile.get(key).push(i);
    });
    for (const [key, ids] of byTile) {
      const g = packHouses(ids.map((i) => houses[i]), ids);
      g.computeBoundingSphere();
      farTriangles += g.userData.triangles;
      const mesh = new THREE.Mesh(g, farMaterial);
      mesh.frustumCulled = false;      // MapLibre's matrix is not a camera three.js can cull with
      mesh.name = tiles.length ? `houses-${key}` : 'houses';
      group.add(mesh);
      tiles.push(mesh);
    }
    vertexBytes = farTriangles * 3 * VERTEX_BYTES;
    const segs = inkOf(houses);
    farEdges = segs.length / 7;
    const hids = new Uint16Array(farEdges);
    let e = 0;
    houses.forEach((h, i) => { for (let k = 0; k < h.edges.length; k++) hids[e++] = i; });
    const lines = createInkMesh(segs, uniforms, { hids });
    lines.name = 'ink';
    group.add(lines);
  }

  // ---- near ring -----------------------------------------------------------------------------------------
  const pools = {
    eave: createPiecePool(eaveUnitGeometry(), nearMaterial, 'roof.eave.unit', 2048),
    imbrex: createPiecePool(imbrexGeometry(), nearMaterial, 'roof.imbrex', 1024),
    antefix: createPiecePool(antefixGeometry(), nearMaterial, 'roof.antefix', 256),
    box: createPiecePool(boxGeometry(), nearMaterial, 'box', 2048),
  };
  for (const p of Object.values(pools)) group.add(p.object);
  const cache = new Map();   // "index:eaves" -> built house
  const near = { focus: null, mesh: null, ink: null, houses: 0, triangles: 0, edges: 0, windows: 0, shutters: 0, balconies: 0 };
  const clearNear = () => {
    if (near.mesh) { group.remove(near.mesh); near.mesh.geometry.dispose(); near.mesh = null; }
    if (near.ink) { group.remove(near.ink); near.ink.geometry.dispose(); near.ink.material.dispose(); near.ink = null; }
    for (const p of Object.values(pools)) p.fill([]);
    flags.fill(0);
    flagTex.needsUpdate = true;
    Object.assign(near, { focus: null, houses: 0, triangles: 0, edges: 0, windows: 0, shutters: 0, balconies: 0 });
  };
  /**
   * Keep the near ring round the eye. Cheap when nothing moved; a refill rebuilds the ring's houses
   * (cached per house) and refills the piece pools.
   * @param {{eye:[number,number], forward:[number,number], ahead?:number, enabled?:boolean}} view eye and unit view
   *   direction on the ground in local metres [x, z]; ahead: how far in front of the eye the focus may lie
   * @returns {boolean} whether the ring was refilled
   */
  const updateNear = ({ eye, forward, ahead = NEAR_AHEAD, enabled = true }) => {
    if (!enabled || !lots.length) {
      if (near.focus) clearNear();
      return false;
    }
    const f = [eye[0] + forward[0] * Math.min(ahead, NEAR_AHEAD), eye[1] + forward[1] * Math.min(ahead, NEAR_AHEAD)];
    if (near.focus && Math.hypot(f[0] - near.focus[0], f[1] - near.focus[1]) < NEAR_STEP) return false;
    clearNear();
    near.focus = f;
    const houses = [];
    lots.forEach((l, i) => {
      const d = Math.hypot(l.cx - f[0], l.cz - f[1]);
      if (d > NEAR_RADIUS) return;
      const eaves = d <= EAVE_RADIUS;
      const key = `${i}:${eaves ? 1 : 0}`;
      let h = cache.get(key);
      if (!h) {
        h = build(i, 1, eaves);
        cache.set(key, h);
        if (cache.size > CACHE_MAX) cache.delete(cache.keys().next().value);
      }
      houses.push(h);
      flags[i] = 255;
      near.windows += h.windows;
      near.shutters += h.shutters;
      near.balconies += h.features.includes('balcony') ? 1 : 0;
    });
    flagTex.needsUpdate = true;
    near.houses = houses.length;
    if (!houses.length) return true;
    const g = packHouses(houses);
    near.triangles = g.userData.triangles;
    near.mesh = new THREE.Mesh(g, nearMaterial);
    near.mesh.frustumCulled = false;
    near.mesh.name = 'houses-near';
    group.add(near.mesh);
    const segs = inkOf(houses);
    near.edges = segs.length / 7;
    near.ink = createInkMesh(segs, uniforms);
    near.ink.name = 'ink-near';
    group.add(near.ink);
    for (const k of Object.keys(pools)) pools[k].fill(houses.map((h) => h.pieces[k]));
    return true;
  };

  const placed = (data.trees ?? []).map((t) => {
    const [x, z] = local([t.lng, t.lat]);
    return { x, z, y: groundAt(t.lng, t.lat) - base, species: t.species, height_m: t.height_m, variant: t.variant };
  });
  const { meshes, triangles: treeTris } = createTreeMeshes(placed, uniforms);
  for (const m of meshes) group.add(m);

  const farShown = () => tiles.reduce((s, t) => s + (t.visible ? t.geometry.userData.triangles : 0), 0);
  /** What is submitted right now. Trees: the triangles of the crowns that show. */
  const stats = () => {
    const pieces = Object.fromEntries(Object.entries(pools).map(([k, p]) => [k, p.count]));
    const pieceTriangles = Object.values(pools).reduce((s, p) => s + p.triangles(), 0);
    const pieceCalls = Object.values(pools).filter((p) => p.count > 0).length;
    return {
      houses: lots.length,
      nearHouses: near.houses,
      triangles: farShown() + near.triangles + pieceTriangles + treeTris + (farEdges + near.edges) * 2,
      farTriangles, farShown: farShown(), tiles: tiles.length, tilesShown: tiles.filter((t) => t.visible).length, nearTriangles: near.triangles, pieceTriangles, treeTriangles: treeTris, inkEdges: farEdges + near.edges,
      pieces, windows: near.windows, shutters: near.shutters, balconies: near.balconies,
      drawCalls: tiles.filter((t) => t.visible).length + (lots.length ? 1 : 0) + (near.mesh ? 2 : 0) + pieceCalls + meshes.length,
      vertexBytes: vertexBytes + near.triangles * 3 * VERTEX_BYTES,
    };
  };

  group.userData = {
    uniforms,
    stats,
    baseElevation: base,
    origin: data.origin,
    local,
    updateNear,
    cull,
    dispose() {
      clearNear();
      for (const p of Object.values(pools)) p.dispose();
      flagTex.dispose();
      group.traverse((o) => { o.geometry?.dispose?.(); o.material?.dispose?.(); });
    },
  };
  return group;
}
