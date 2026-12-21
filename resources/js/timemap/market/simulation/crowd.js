// Local avoidance for capsule actors (plan 5): a spatial hash, a velocity-obstacle style steer
// with stable tie-breaks, and a positional pass that keeps capsules from overlapping.

export function createHash(size = 1) {
  const cells = new Map();
  const key = (ix, iz) => (ix + 512) * 4096 + (iz + 512);
  return {
    clear() { cells.clear(); },
    insert(a) {
      const k = key(Math.floor(a.pos[0] / size), Math.floor(a.pos[1] / size));
      let list = cells.get(k);
      if (!list) cells.set(k, (list = []));
      list.push(a);
    },
    /** actors in the cells around p, in insertion order */
    near(p, r, out = []) {
      out.length = 0;
      const x0 = Math.floor((p[0] - r) / size), x1 = Math.floor((p[0] + r) / size);
      const z0 = Math.floor((p[1] - r) / size), z1 = Math.floor((p[1] + r) / size);
      for (let ix = x0; ix <= x1; ix++) for (let iz = z0; iz <= z1; iz++) {
        const list = cells.get(key(ix, iz));
        if (list) for (const a of list) out.push(a);
      }
      return out;
    },
  };
}

/** who gives way between a and b: 1 = a yields fully, 0 = b yields; ties go by id so both sides agree */
export function yieldShare(a, b) {
  if (a.priority !== b.priority) return a.priority < b.priority ? 1 : 0.3;
  return a.id < b.id ? 0.45 : 0.55;
}

/**
 * Bends a desired velocity around neighbours on a collision course within the horizon.
 * Passes to the right of a head-on neighbour; slows to let a higher-priority mover cross.
 */
export function steer(a, des, near, horizon = 1.6) {
  const sp = Math.hypot(des[0], des[1]);
  if (sp < 1e-6) return des;
  const hx = des[0] / sp, hz = des[1] / sp, rx = -hz, rz = hx;
  let side = 0, scale = 1;
  for (const b of near) {
    if (b === a) continue;
    const px = b.pos[0] - a.pos[0], pz = b.pos[1] - a.pos[1];
    const d = Math.hypot(px, pz);
    if (d > 3 || px * hx + pz * hz < -0.2) continue; // ignore people behind
    const R = a.radius + b.radius + 0.12;
    const vx = des[0] - b.vel[0], vz = des[1] - b.vel[1], vv = vx * vx + vz * vz;
    const t = vv > 1e-6 ? Math.max(0, Math.min(horizon, (px * vx + pz * vz) / vv)) : 0;
    const cd = Math.hypot(px - vx * t, pz - vz * t);
    if (cd >= R) continue;
    const share = yieldShare(a, b);
    const urgency = (1 - t / horizon) * ((R - cd) / R + 0.25) * share;
    const lateral = px * rx + pz * rz; // > 0: b is on our right
    side += (lateral > 0.05 ? -1 : 1) * urgency;
    const bMoving = Math.hypot(b.vel[0], b.vel[1]) > 0.3;
    if (bMoving && b.priority > a.priority && t < 0.9) scale = Math.min(scale, Math.max(0.1, t / 0.9));
    if (d < R + 0.05 && px * hx + pz * hz > 0) scale = Math.min(scale, 0.35); // touching someone ahead
  }
  if (!side && scale === 1) return des;
  side = Math.max(-1.2, Math.min(1.2, side));
  let ox = hx + rx * side * 1.4, oz = hz + rz * side * 1.4;
  const ol = Math.hypot(ox, oz) || 1;
  ox /= ol; oz /= ol;
  return [ox * sp * scale, oz * sp * scale];
}

/** Pushes overlapping capsules apart; the one that is moving and lower in priority moves most. */
export function separate(actors, hash, isFree) {
  const buf = [];
  for (const a of actors) {
    hash.near(a.pos, 1, buf);
    for (const b of buf) {
      if (b === a || b.id <= a.id) continue; // each pair once, in a stable order
      let nx = b.pos[0] - a.pos[0], nz = b.pos[1] - a.pos[1];
      let d = Math.hypot(nx, nz);
      const R = a.radius + b.radius;
      if (d >= R) continue;
      if (d < 1e-6) { nx = 1; nz = 0; d = 1e-6; } else { nx /= d; nz /= d; }
      const push = R - d;
      const ma = mobility(a), mb = mobility(b);
      if (ma + mb === 0) continue;
      const wa = ma / (ma + mb), wb = 1 - wa;
      const pa = [a.pos[0] - nx * push * wa, a.pos[1] - nz * push * wa];
      const pb = [b.pos[0] + nx * push * wb, b.pos[1] + nz * push * wb];
      a.pos = slide(a.pos, pa, isFree);
      b.pos = slide(b.pos, pb, isFree);
    }
  }
}

// the push if it lands on free ground, else whichever single axis of it does
function slide(p, q, isFree) {
  if (isFree(q)) return q;
  if (isFree([q[0], p[1]])) return [q[0], p[1]];
  if (isFree([p[0], q[1]])) return [p[0], q[1]];
  return p;
}

function mobility(a) {
  const moving = Math.hypot(a.vel[0], a.vel[1]) > 0.15;
  if (!moving && a.role === 'hero') return 0; // the directed hero keeps her feet planted
  return (moving ? 1 : 0.05) / a.priority; // people standing still are hard to shove
}
