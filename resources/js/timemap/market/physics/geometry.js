// The shared geometric pass (plan 6): whatever proposed the displacements (XPBD or a neural model),
// collisions and pins are applied here as hard constraints, and only the accepted state becomes history.
// A model is never the sole clipping test.
//
// Colliders: { type: 'capsule', a: [x,y,z], b: [x,y,z], r }   swept leg, pelvis, stall post
//            { type: 'plane', normal: [x,y,z], point: [x,y,z] } ground, counter top (free side = +normal)

const EPS = 1e-9;

/**
 * Push one point out of every collider (plus margin). Writes the result back into x at k.
 * When vel is given, removes the velocity component into the surface it was pushed out of.
 * @returns {number} the deepest penetration found, metres (inside the surface itself, margin excluded)
 */
export function projectPoint(x, k, colliders, margin, vel) {
  let deepest = 0;
  for (let c = 0; c < colliders.length; c++) {
    const col = colliders[c];
    const px = x[k], py = x[k + 1], pz = x[k + 2];
    let nx, ny, nz, dist, r;
    if (col.type === 'capsule') {
      const a = col.a, b = col.b;
      const abx = b[0] - a[0], aby = b[1] - a[1], abz = b[2] - a[2];
      const ab2 = abx * abx + aby * aby + abz * abz;
      let s = ab2 > EPS ? ((px - a[0]) * abx + (py - a[1]) * aby + (pz - a[2]) * abz) / ab2 : 0;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const cx = a[0] + s * abx, cy = a[1] + s * aby, cz = a[2] + s * abz;
      nx = px - cx; ny = py - cy; nz = pz - cz;
      dist = Math.sqrt(nx * nx + ny * ny + nz * nz);
      r = col.r;
      if (dist >= r + margin) continue;
      if (dist < EPS) { nx = 0; ny = 0; nz = 1; } else { nx /= dist; ny /= dist; nz /= dist; }
      const push = r + margin;
      x[k] = cx + nx * push; x[k + 1] = cy + ny * push; x[k + 2] = cz + nz * push;
      if (r - dist > deepest) deepest = r - dist;
    } else if (col.type === 'plane') {
      const n = col.normal, p0 = col.point;
      const d = (px - p0[0]) * n[0] + (py - p0[1]) * n[1] + (pz - p0[2]) * n[2];
      if (d >= margin) continue;
      nx = n[0]; ny = n[1]; nz = n[2];
      const corr = margin - d;
      x[k] += nx * corr; x[k + 1] += ny * corr; x[k + 2] += nz * corr;
      if (-d > deepest) deepest = -d;
    } else continue;
    if (vel) {
      const vn = vel[k] * nx + vel[k + 1] * ny + vel[k + 2] * nz;
      if (vn < 0) { vel[k] -= vn * nx; vel[k + 1] -= vn * ny; vel[k + 2] -= vn * nz; }
    }
  }
  return deepest;
}

/** Deepest penetration of a state against colliders, metres, without changing it. */
export function deepestPenetration(x, n, colliders, scratch3 = new Float64Array(3)) {
  let deepest = 0;
  for (let i = 0; i < n; i++) {
    scratch3[0] = x[3 * i]; scratch3[1] = x[3 * i + 1]; scratch3[2] = x[3 * i + 2];
    const d = projectPoint(scratch3, 0, colliders, 0, null);
    if (d > deepest) deepest = d;
  }
  return deepest;
}

/**
 * Commit a proposal: x_new = x + dx, pins to their targets, collisions projected, velocities and history updated.
 * @param {object} s cloth state (see xpbd.js createCloth)
 * @param {Float64Array} dx proposed displacement per vertex
 * @param {Float64Array|null} vProposed proposed end velocity (XPBD has one); null derives it from positions
 * @returns {number} deepest penetration of the proposal before projection, metres
 */
export function commit(s, dx, vProposed, dt, colliders) {
  const { n, x, v, prev, invMass, pinTarget, xNew, margin } = s;
  let deepest = 0;
  for (let i = 0; i < n; i++) {
    const k = 3 * i;
    if (invMass[i] === 0) {
      xNew[k] = pinTarget[k]; xNew[k + 1] = pinTarget[k + 1]; xNew[k + 2] = pinTarget[k + 2];
      v[k] = (xNew[k] - x[k]) / dt; v[k + 1] = (xNew[k + 1] - x[k + 1]) / dt; v[k + 2] = (xNew[k + 2] - x[k + 2]) / dt;
      continue;
    }
    xNew[k] = x[k] + dx[k]; xNew[k + 1] = x[k + 1] + dx[k + 1]; xNew[k + 2] = x[k + 2] + dx[k + 2];
    if (vProposed) { v[k] = vProposed[k]; v[k + 1] = vProposed[k + 1]; v[k + 2] = vProposed[k + 2]; }
    else { v[k] = dx[k] / dt; v[k + 1] = dx[k + 1] / dt; v[k + 2] = dx[k + 2] / dt; }
    const d = projectPoint(xNew, k, colliders, margin, v);
    if (d > deepest) deepest = d;
  }
  prev.set(x);
  x.set(xNew);
  return deepest;
}
