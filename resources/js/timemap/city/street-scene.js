import * as THREE from 'three';
import { buildHouse, seeded } from './house-kit.js';
import { createCityUniforms, createWashMaterial } from './wash-material.js';
import { createInkMesh } from './ink-lines.js';
import { createTreeMeshes } from './trees.js';
import { INK_WEIGHTS } from './palette.js';

/**
 * Build the M0 street from public/map-cities/rome/m0-street.json.
 *
 * The group is in local metres around `data.origin` (x east, y up, z south), with y = 0 at the ground
 * of the origin. Place it with modelMatrix([origin.lng, origin.lat], userData.baseElevation).
 * Each frame set userData.uniforms.{uCenterW, uPx, uResolution, uFade}.
 *
 * @param {{origin:[number,number], lots:Array, wall_shade?:Object, trees?:Array}} data
 * @param {(lng:number, lat:number) => number} groundAt metres of elevation
 * @returns {THREE.Group} userData: {uniforms, stats:{triangles, drawCalls}, baseElevation, origin, dispose}
 */
export function buildStreetScene(data, groundAt = () => 0) {
  const [lng0, lat0] = data.origin;
  const kx = 111320 * Math.cos((lat0 * Math.PI) / 180);
  const ky = 110574;
  const local = ([lng, lat]) => [(lng - lng0) * kx, -(lat - lat0) * ky];
  const base = groundAt(lng0, lat0);

  const P = [], N = [], C = [], H = [], S = [], ink = [];
  let triangles = 0;
  for (const lot of data.lots ?? []) {
    const polygon = lot.polygon.map(local);
    const front = lot.front ? local(lot.front) : undefined;
    const groundY = groundAt(...(lot.front ?? lot.polygon[0])) - base;
    const house = buildHouse({ ...lot, polygon, front }, groundY, data.wall_shade?.[lot.id], seeded(lot.seed ?? 1));
    for (const [src, dst] of [[house.positions, P], [house.normals, N], [house.colors, C], [house.heights, H], [house.shades, S]]) {
      for (let i = 0; i < src.length; i++) dst.push(src[i]);
    }
    triangles += house.triangles;
    for (const e of house.edges) ink.push(e[0], e[1], e[2], e[3], e[4], e[5], INK_WEIGHTS[e[6]] ?? 0.5);
  }

  const uniforms = createCityUniforms();
  const group = new THREE.Group();
  group.name = 'street-scene';
  let drawCalls = 0;

  if (P.length) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    g.setAttribute('height', new THREE.Float32BufferAttribute(H, 1));
    g.setAttribute('shade', new THREE.Float32BufferAttribute(S, 1));
    const houses = new THREE.Mesh(g, createWashMaterial(uniforms));
    houses.frustumCulled = false;
    houses.name = 'houses';
    group.add(houses);
    drawCalls++;
  }
  if (ink.length) {
    const lines = createInkMesh(Float32Array.from(ink), uniforms);
    lines.name = 'ink';
    group.add(lines);
    drawCalls++;
  }
  const placed = (data.trees ?? []).map((t) => {
    const [x, z] = local([t.lng, t.lat]);
    return { x, z, y: groundAt(t.lng, t.lat) - base, species: t.species, height_m: t.height_m, variant: t.variant };
  });
  const { meshes, triangles: treeTris } = createTreeMeshes(placed, uniforms);
  for (const m of meshes) { group.add(m); drawCalls++; }
  triangles += treeTris;

  group.userData = {
    uniforms,
    stats: { triangles, drawCalls },
    baseElevation: base,
    origin: data.origin,
    dispose() {
      group.traverse((o) => { o.geometry?.dispose?.(); o.material?.dispose?.(); });
    },
  };
  return group;
}
