// XPBD cloth on a regular grid: the physical baseline and the fallback for awning, cloak and skirt (plan 6).
// Small steps: fixed substeps per 1/60 s step, one constraint pass each. Distance (stretch, shear) and
// bending (distance across two cells) constraints with compliance, linear damping, gravity, wind drag
// per triangle normal, capsule and plane contact. The step is split in two so a neural model can take
// the first half: propose displacements (xpbdPropose), then the shared geometric pass commits (geometry.js).

import { CLOCK } from '../contracts.js';
import { commit, deepestPenetration, projectPoint } from './geometry.js';

const G = -9.81;
const RHO_AIR = 1.2;

/**
 * @param {object} o
 * @param {number} o.width metres along frame.u
 * @param {number} o.height metres along frame.v
 * @param {number} o.nx vertices along u (>= 2)
 * @param {number} o.ny vertices along v (>= 2)
 * @param {Array<[number,number]>|((i:number,j:number)=>boolean)} [o.pins] grid cells [i, j] held in place
 * @param {number[]} [o.origin=[0,0,0]] world position of vertex (0, 0)
 * @param {{u:number[], v:number[]}} [o.frame] unit axes of the sheet (default u = +X, v = -Y, a hanging sheet)
 * @param {number} [o.areaDensity=0.3] kg/m^2 (linen, light canvas)
 * @param {number} [o.substeps=10]
 * @param {number} [o.stretchCompliance=1e-7] m/N
 * @param {number} [o.shearCompliance=1e-6]
 * @param {number} [o.bendCompliance=2e-3]
 * @param {number} [o.damping=0.4] 1/s, linear velocity damping
 * @param {number} [o.dragCoefficient=1.2]
 * @param {number} [o.margin=0.005] m kept between cloth and colliders (cloth thickness)
 */
export function createCloth({
  width, height, nx, ny, pins = [], origin = [0, 0, 0], frame = { u: [1, 0, 0], v: [0, -1, 0] },
  areaDensity = 0.3, substeps = 10, stretchCompliance = 1e-7, shearCompliance = 1e-6, bendCompliance = 2e-3,
  damping = 0.4, dragCoefficient = 1.2, margin = 0.005,
} = {}) {
  if (!(nx >= 2 && ny >= 2 && width > 0 && height > 0)) throw new Error('cloth needs nx, ny >= 2 and a positive size');
  const n = nx * ny;
  const idx = (i, j) => j * nx + i;
  const x = new Float64Array(3 * n);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const a = (i / (nx - 1)) * width, b = (j / (ny - 1)) * height, k = 3 * idx(i, j);
    for (let c = 0; c < 3; c++) x[k + c] = origin[c] + frame.u[c] * a + frame.v[c] * b;
  }

  // mass: each vertex carries its share of the sheet
  const vertexMass = (areaDensity * width * height) / ((nx - 1) * (ny - 1));
  const mass = new Float64Array(n);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const edge = (i === 0 || i === nx - 1 ? 0.5 : 1) * (j === 0 || j === ny - 1 ? 0.5 : 1);
    mass[idx(i, j)] = vertexMass * edge;
  }
  const invMass = new Float64Array(n);
  for (let i = 0; i < n; i++) invMass[i] = 1 / mass[i];
  const pinned = [];
  const isPin = typeof pins === 'function' ? pins : (() => { const s = new Set(pins.map(([i, j]) => idx(i, j))); return (i, j) => s.has(idx(i, j)); })();
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if (isPin(i, j)) { invMass[idx(i, j)] = 0; pinned.push(idx(i, j)); }

  // constraints, stretch first so maxStretch reads only the structural ones
  const ca = [], cb = [], comp = [];
  const add = (p, q, c) => { ca.push(p); cb.push(q); comp.push(c); };
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    if (i + 1 < nx) add(idx(i, j), idx(i + 1, j), stretchCompliance);
    if (j + 1 < ny) add(idx(i, j), idx(i, j + 1), stretchCompliance);
  }
  const nStretch = ca.length;
  for (let j = 0; j + 1 < ny; j++) for (let i = 0; i + 1 < nx; i++) {
    add(idx(i, j), idx(i + 1, j + 1), shearCompliance);
    add(idx(i + 1, j), idx(i, j + 1), shearCompliance);
  }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    if (i + 2 < nx) add(idx(i, j), idx(i + 2, j), bendCompliance);
    if (j + 2 < ny) add(idx(i, j), idx(i, j + 2), bendCompliance);
  }
  const nc = ca.length;
  const A = Int32Array.from(ca), B = Int32Array.from(cb), compliance = Float64Array.from(comp);
  const rest = new Float64Array(nc);
  for (let c = 0; c < nc; c++) {
    const p = 3 * A[c], q = 3 * B[c];
    rest[c] = Math.hypot(x[p] - x[q], x[p + 1] - x[q + 1], x[p + 2] - x[q + 2]);
  }
  // triangles for drag and rendering
  const tris = new Uint32Array(6 * (nx - 1) * (ny - 1));
  let t3 = 0;
  for (let j = 0; j + 1 < ny; j++) for (let i = 0; i + 1 < nx; i++) {
    const a = idx(i, j), b = idx(i + 1, j), c = idx(i, j + 1), d = idx(i + 1, j + 1);
    tris[t3++] = a; tris[t3++] = c; tris[t3++] = b;
    tris[t3++] = b; tris[t3++] = c; tris[t3++] = d;
  }

  const state = {
    n, nx, ny, x, v: new Float64Array(3 * n), prev: Float64Array.from(x), xNew: new Float64Array(3 * n),
    invMass, mass, pinned: Int32Array.from(pinned), pinTarget: Float64Array.from(x), margin,
    A, B, rest, compliance, nStretch, tris,
    params: { substeps, damping, dragCoefficient },
    // scratch, allocated once
    scratch: {
      p: new Float64Array(3 * n), pPrev: new Float64Array(3 * n), vel: new Float64Array(3 * n), acc: new Float64Array(3 * n),
      wind: new Float64Array(3 * n), pinStart: new Float64Array(3 * n), dx: new Float64Array(3 * n), w3: [0, 0, 0],
    },
  };

  const positions = new Float32Array(3 * n);
  const telemetry = { steps: 0, maxStretch: 0, penetrationsCm: 0, proposalPenetrationCm: 0, deepMs: 0, longestDeepMs: 0, settleEnergy: 0 };
  const sync = () => { for (let i = 0; i < 3 * n; i++) positions[i] = x[i]; };
  sync();
  const probe = new Float64Array(3);

  /**
   * One fixed step with any proposer, then the shared geometric pass.
   * @param {(state:object, wind:object, dt:number, t:number, colliders:object[]) => ({dx:Float64Array, v?:Float64Array}|null)} proposer
   * @returns {boolean} false when the proposer missed and nothing was committed
   */
  function advance(dt, wind, t, colliders = [], proposer = xpbdPropose) {
    // what a viewer sees: the last committed cloth against this step's colliders
    const visible = deepestPenetration(x, n, colliders, probe);
    const prop = proposer(state, wind, dt, t, colliders);
    if (!prop) return false;
    const deep = commit(state, prop.dx, prop.v ?? null, dt, colliders);
    telemetry.steps++;
    telemetry.penetrationsCm = visible * 100;
    telemetry.proposalPenetrationCm = deep * 100;
    telemetry.deepMs = visible > 0.01 ? telemetry.deepMs + dt * 1000 : 0;
    if (telemetry.deepMs > telemetry.longestDeepMs) telemetry.longestDeepMs = telemetry.deepMs;
    let ms = 0;
    for (let c = 0; c < state.nStretch; c++) {
      const p = 3 * A[c], q = 3 * B[c];
      const s = Math.abs(Math.hypot(x[p] - x[q], x[p + 1] - x[q + 1], x[p + 2] - x[q + 2]) / rest[c] - 1);
      if (s > ms) ms = s;
    }
    telemetry.maxStretch = ms;
    telemetry.settleEnergy = kineticEnergy(state);
    sync();
    return true;
  }

  return {
    state, positions, telemetry, indices: tris, nx, ny, n,
    /** XPBD step: propose with XPBD, commit with the shared pass. dt is normally CLOCK.physicsDt. */
    step(dt = CLOCK.physicsDt, wind = null, t = 0, colliders = []) { return advance(dt, wind, t, colliders); },
    advance,
    /** move a pinned vertex (shoulder anchor, awning rope) to a new world position; it follows next step */
    setPin(i, j, px, py, pz) { const k = 3 * idx(i, j); state.pinTarget[k] = px; state.pinTarget[k + 1] = py; state.pinTarget[k + 2] = pz; },
    index: idx,
  };
}

/** kinetic energy of the free vertices, joules */
export function kineticEnergy(s) {
  let e = 0;
  for (let i = 0; i < s.n; i++) {
    if (s.invMass[i] === 0) continue;
    const k = 3 * i;
    e += 0.5 * s.mass[i] * (s.v[k] * s.v[k] + s.v[k + 1] * s.v[k + 1] + s.v[k + 2] * s.v[k + 2]);
  }
  return e;
}

/**
 * The XPBD proposer: runs the substeps on scratch copies and returns the displacement over dt
 * and the end velocity. Does not touch the committed state.
 */
export function xpbdPropose(s, wind, dt, t, colliders = []) {
  const { n, x, v, invMass, pinTarget, A, B, rest, compliance, tris, margin } = s;
  const { substeps, damping, dragCoefficient } = s.params;
  const { p, pPrev, vel, acc, pinStart, dx, w3 } = s.scratch;
  const wv = s.scratch.wind;
  const h = dt / substeps;

  // external acceleration, once per step: gravity + wind drag per triangle normal
  acc.fill(0);
  if (wind) for (let i = 0; i < n; i++) {
    const k = 3 * i;
    wind.sample(x[k], x[k + 1], x[k + 2], t, w3);
    wv[k] = w3[0]; wv[k + 1] = w3[1]; wv[k + 2] = w3[2];
  } else wv.fill(0);
  for (let f = 0; f < tris.length; f += 3) {
    const a = 3 * tris[f], b = 3 * tris[f + 1], c = 3 * tris[f + 2];
    const e1x = x[b] - x[a], e1y = x[b + 1] - x[a + 1], e1z = x[b + 2] - x[a + 2];
    const e2x = x[c] - x[a], e2y = x[c + 1] - x[a + 1], e2z = x[c + 2] - x[a + 2];
    let nX = e1y * e2z - e1z * e2y, nY = e1z * e2x - e1x * e2z, nZ = e1x * e2y - e1y * e2x;
    const len = Math.sqrt(nX * nX + nY * nY + nZ * nZ);
    if (len < 1e-12) continue;
    const area = 0.5 * len;
    nX /= len; nY /= len; nZ /= len;
    // relative air velocity at the triangle
    const rx = (wv[a] + wv[b] + wv[c] - v[a] - v[b] - v[c]) / 3;
    const ry = (wv[a + 1] + wv[b + 1] + wv[c + 1] - v[a + 1] - v[b + 1] - v[c + 1]) / 3;
    const rz = (wv[a + 2] + wv[b + 2] + wv[c + 2] - v[a + 2] - v[b + 2] - v[c + 2]) / 3;
    const rn = rx * nX + ry * nY + rz * nZ;
    const F = (0.5 * RHO_AIR * dragCoefficient * area * Math.abs(rn) * rn) / 3;
    acc[a] += F * nX; acc[a + 1] += F * nY; acc[a + 2] += F * nZ;
    acc[b] += F * nX; acc[b + 1] += F * nY; acc[b + 2] += F * nZ;
    acc[c] += F * nX; acc[c + 1] += F * nY; acc[c + 2] += F * nZ;
  }
  for (let i = 0; i < n; i++) {
    const k = 3 * i, im = invMass[i];
    acc[k] *= im; acc[k + 1] = acc[k + 1] * im + G; acc[k + 2] *= im;
  }

  p.set(x); vel.set(v); pinStart.set(x);
  const keep = Math.max(0, 1 - damping * h);
  const nc = A.length;
  for (let sub = 1; sub <= substeps; sub++) {
    pPrev.set(p);
    const u = sub / substeps;
    for (let i = 0; i < n; i++) {
      const k = 3 * i;
      if (invMass[i] === 0) { // pins move kinematically to their target over the step
        for (let c = 0; c < 3; c++) p[k + c] = pinStart[k + c] + (pinTarget[k + c] - pinStart[k + c]) * u;
        continue;
      }
      vel[k] = (vel[k] + h * acc[k]) * keep;
      vel[k + 1] = (vel[k + 1] + h * acc[k + 1]) * keep;
      vel[k + 2] = (vel[k + 2] + h * acc[k + 2]) * keep;
      p[k] += h * vel[k]; p[k + 1] += h * vel[k + 1]; p[k + 2] += h * vel[k + 2];
    }
    const h2 = h * h;
    for (let c = 0; c < nc; c++) {
      const ia = A[c], ib = B[c];
      const wa = invMass[ia], wb = invMass[ib];
      const w = wa + wb;
      if (w === 0) continue;
      const pa = 3 * ia, pb = 3 * ib;
      const gx = p[pa] - p[pb], gy = p[pa + 1] - p[pb + 1], gz = p[pa + 2] - p[pb + 2];
      const len = Math.sqrt(gx * gx + gy * gy + gz * gz);
      if (len < 1e-12) continue;
      const C = len - rest[c];
      const dl = -C / (w + compliance[c] / h2) / len;
      p[pa] += wa * dl * gx; p[pa + 1] += wa * dl * gy; p[pa + 2] += wa * dl * gz;
      p[pb] -= wb * dl * gx; p[pb + 1] -= wb * dl * gy; p[pb + 2] -= wb * dl * gz;
    }
    if (colliders.length) for (let i = 0; i < n; i++) if (invMass[i] !== 0) projectPoint(p, 3 * i, colliders, margin, null);
    for (let i = 0; i < 3 * n; i++) vel[i] = (p[i] - pPrev[i]) / h;
  }
  for (let i = 0; i < 3 * n; i++) dx[i] = p[i] - x[i];
  return { dx, v: vel };
}
