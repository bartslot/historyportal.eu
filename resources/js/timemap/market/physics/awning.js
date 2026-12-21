// The fruit stall's striped awning (plan 6: start with a visible, pinned awning, independent of Arissa).
// About 2.4 x 1.6 m, back edge pinned to the stall frame, front corners tied to poles, the front edge between
// them loose so the gust lifts it first. A THREE.Mesh whose BufferGeometry reads the cloth's positions directly.
// Placeholder material only: the lead applies the History Lines wash.

import * as THREE from 'three';
import { createCloth } from './xpbd.js';
import { createSolver } from './solver.js';

/**
 * @param {object} o
 * @param {object} o.layout market-layout.json
 * @param {string} [o.stallId='fruit']
 * @param {number} [o.width=2.4] across the counter
 * @param {number} [o.depth=1.6] back to front, along the cloth
 * @param {number} [o.backHeight=2.4] m above market ground
 * @param {number} [o.frontDrop=0.3] how much lower the front edge hangs
 * @param {number} [o.nx=13] @param {number} [o.ny=9]
 * @param {'xpbd'|'neural'} [o.mode='xpbd'] @param {object} [o.backend] neural proposer, none ships yet
 */
export function createAwning({ layout, stallId = 'fruit', width = 2.4, depth = 1.6, backHeight = 2.4, frontDrop = 0.3, nx = 13, ny = 9, mode = 'xpbd', backend = null, gpu, stripes = 6 } = {}) {
  const stall = layout?.stalls?.find((s) => s.id === stallId);
  if (!stall) throw new Error(`no stall "${stallId}" in the layout`);
  // footprint centre and the direction the counter faces (front of the awning)
  const cx = stall.footprint.reduce((s, p) => s + p[0], 0) / stall.footprint.length;
  const cz = stall.footprint.reduce((s, p) => s + p[1], 0) / stall.footprint.length;
  const fl = Math.hypot(...stall.counterFacing);
  const fx = stall.counterFacing[0] / fl, fz = stall.counterFacing[1] / fl;
  const sin = frontDrop / depth, cos = Math.sqrt(1 - sin * sin);
  const horiz = depth * cos;
  const back = [cx - fx * horiz / 2, backHeight, cz - fz * horiz / 2];
  const u = [-fz, 0, fx];                 // across the counter
  const v = [fx * cos, -sin, fz * cos];   // back to front, sloping down
  const origin = [back[0] - u[0] * width / 2, back[1], back[2] - u[2] * width / 2];

  const cloth = createCloth({
    width, height: depth, nx, ny, origin, frame: { u, v }, areaDensity: 0.35,
    pins: (i, j) => j === 0 || (j === ny - 1 && (i === 0 || i === nx - 1)),
  });
  const solver = createSolver({ mode, cloth, backend, ...(gpu !== undefined ? { gpu } : {}) });

  const geometry = new THREE.BufferGeometry();
  const position = new THREE.BufferAttribute(cloth.positions, 3);
  position.setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute('position', position);
  const uv = new Float32Array(2 * cloth.n);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const k = cloth.index(i, j); uv[2 * k] = i / (nx - 1); uv[2 * k + 1] = j / (ny - 1); }
  geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geometry.setIndex(new THREE.BufferAttribute(cloth.indices, 1));
  geometry.computeVertexNormals();

  // two-texel stripe texture, repeated: cream and ochre linen (placeholder)
  const tex = new THREE.DataTexture(new Uint8Array([236, 224, 196, 255, 196, 140, 64, 255]), 2, 1);
  tex.wrapS = THREE.RepeatWrapping; tex.magFilter = THREE.NearestFilter; tex.minFilter = THREE.NearestFilter;
  tex.repeat.set(stripes / 2, 1);
  tex.needsUpdate = true;
  const material = new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, roughness: 0.9 });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = `awning:${stallId}`;
  mesh.frustumCulled = false; // vertices move every step; the bounds would go stale
  mesh.userData.physics = { cloth, solver };

  return {
    mesh, cloth, solver,
    /** one fixed physics step (CLOCK.physicsDt), then the geometry follows */
    step(dt, wind, t, colliders = []) {
      solver.step(dt, wind, t, colliders);
      position.needsUpdate = true;
      geometry.computeVertexNormals();
    },
    telemetry() { return { ...cloth.telemetry, ...solver.telemetry }; },
    dispose() { geometry.dispose(); material.dispose(); tex.dispose(); },
  };
}
