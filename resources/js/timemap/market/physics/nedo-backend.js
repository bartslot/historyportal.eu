// The neural proposer for solver.js (plan 6, neural world milestone): the pretrained NeDO deformable optimizer
// from nedo-web-sim (Apache-2.0, weights bundled in the package, no network fetch, nothing trained here).
// It runs its own copy of the cloth on a headless WebGPU device (the map stays on WebGL). Each step we hand it
// the same wind as drag forces, advance it, ask for a non-blocking readback, and propose the newest positions
// it has finished as displacements. The shared geometric pass still owns pins and collisions; when the copy
// drifts from the accepted state (a miss fell back to XPBD, or a collision pushed a vertex) it is reset to it.
import { createWorld, ClothPresets } from 'nedo-web-sim';

const RHO_AIR = 1.2;
export const NEDO_MODEL_ID = 'nedo-2026-12-05 (nedo-web-sim 0.6.1)';

/**
 * @param {object} o
 * @param {object} o.cloth createCloth() from xpbd.js: only its grid, triangles and pins are copied; the live
 *   state always comes from the solver's propose(state)
 * @param {'webgpu'|'cpu-ref'} [o.backend='webgpu'] cpu-ref is the package's reference solver for tests (< 200 vertices)
 * @param {object} [o.material] ClothMaterial patch; default canvas, as light as linen
 * @param {number} [o.dragCoefficient=1.2]
 * @param {number} [o.resyncM=0.02] reset the copy when it is this far from the accepted state
 */
export async function createNedoBackend({ cloth, backend = 'webgpu', material = {}, dragCoefficient = 1.2, resyncM = 0.02, worldOptions = {} } = {}) {
  const s0 = cloth.state;
  const n = s0.n;
  let s = s0;
  const world = await createWorld({ backend, fixedDt: 1 / 300, maxSubsteps: 6, solverIterations: 5, precision: 'auto', overloadPolicy: 'drop', ...worldOptions });
  const body = world.addCloth({
    positions: Float32Array.from(s0.x),
    triangles: Uint32Array.from(s0.tris),
    pinnedVertices: Uint32Array.from(s0.pinned),
    material: { ...ClothPresets.canvas, density: 0.3, ...material },
    selfContact: false,
    label: 'awning',
  });
  const stream = body.createReadbackStream();
  const latest = new Float32Array(3 * n);
  const forces = new Float32Array(3 * n);
  const dx = new Float64Array(3 * n);
  const w3 = [0, 0, 0];
  const wv = new Float64Array(3 * n);
  let have = false, inferences = 0, resets = 0;

  // wind drag per triangle normal, the same law the XPBD proposer uses, as forces in newtons
  const windForces = (wind, t) => {
    forces.fill(0);
    if (!wind) return;
    const x = s.x, v = s.v, tris = s.tris;
    for (let i = 0; i < n; i++) { const k = 3 * i; wind.sample(x[k], x[k + 1], x[k + 2], t, w3); wv[k] = w3[0]; wv[k + 1] = w3[1]; wv[k + 2] = w3[2]; }
    for (let f = 0; f < tris.length; f += 3) {
      const a = 3 * tris[f], b = 3 * tris[f + 1], c = 3 * tris[f + 2];
      const e1x = x[b] - x[a], e1y = x[b + 1] - x[a + 1], e1z = x[b + 2] - x[a + 2];
      const e2x = x[c] - x[a], e2y = x[c + 1] - x[a + 1], e2z = x[c + 2] - x[a + 2];
      let nX = e1y * e2z - e1z * e2y, nY = e1z * e2x - e1x * e2z, nZ = e1x * e2y - e1y * e2x;
      const len = Math.hypot(nX, nY, nZ);
      if (len < 1e-12) continue;
      nX /= len; nY /= len; nZ /= len;
      const rx = (wv[a] + wv[b] + wv[c] - v[a] - v[b] - v[c]) / 3;
      const ry = (wv[a + 1] + wv[b + 1] + wv[c + 1] - v[a + 1] - v[b + 1] - v[c + 1]) / 3;
      const rz = (wv[a + 2] + wv[b + 2] + wv[c + 2] - v[a + 2] - v[b + 2] - v[c + 2]) / 3;
      const rn = rx * nX + ry * nY + rz * nZ;
      const F = (0.5 * RHO_AIR * dragCoefficient * 0.5 * len * Math.abs(rn) * rn) / 3;
      for (const k of [a, b, c]) { forces[k] += F * nX; forces[k + 1] += F * nY; forces[k + 2] += F * nZ; }
    }
  };

  const drift = () => {
    let m = 0;
    for (let k = 0; k < 3 * n; k++) m = Math.max(m, Math.abs(latest[k] - s.x[k]));
    return m;
  };

  return {
    modelId: NEDO_MODEL_ID,
    get inferences() { return inferences; },
    get resets() { return resets; },
    /** solver.js backend: the newest finished neural positions as displacements, or null while none is ready */
    propose(state, wind, dt, t) {
      s = state;
      // the copy went its own way (a miss fell back to XPBD, a collision pushed a vertex): start it from the accepted state
      if (have && drift() > resyncM) {
        body.reset(Float32Array.from(state.x), Float32Array.from(state.v));
        have = false;
        resets++;
      }
      windForces(wind, t);
      body.setExternalForces(forces);
      world.advance(dt);
      stream.scheduleReadback();
      if (!stream.consumeLatest(latest)) return null;      // nothing newer yet: a miss, XPBD covers this step
      have = true;
      inferences++;
      for (let k = 0; k < 3 * n; k++) dx[k] = latest[k] - state.x[k];
      return { dx };
    },
    dispose() { stream.dispose(); world.dispose(); },
  };
}
