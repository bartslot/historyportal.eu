// Walkable grid for the market (plan 5): stall footprints grown by the agent radius are blocked,
// A* over 8 neighbours without corner cutting, then string-pulled into a few waypoints.
import { inside } from '../contracts.js';

function segDist(px, pz, [ax, az], [bx, bz]) {
  const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz;
  const t = l2 ? Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / l2)) : 0;
  return Math.hypot(px - ax - dx * t, pz - az - dz * t);
}

function polyDist(p, poly) {
  if (inside(p, poly)) return 0;
  let d = Infinity;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) d = Math.min(d, segDist(p[0], p[1], poly[j], poly[i]));
  return d;
}

export function createNav(layout, { cell = 0.25, radius = 0.28, margin = 0.04 } = {}) {
  const [sx, sz] = layout.size;
  const x0 = -sx / 2, z0 = -sz / 2;
  const nx = Math.round(sx / cell), nz = Math.round(sz / cell), n = nx * nz;
  const grow = radius + margin;
  const blocked = new Uint8Array(n);
  const polys = layout.stalls.map((s) => s.footprint);
  for (let iz = 0; iz < nz; iz++) {
    for (let ix = 0; ix < nx; ix++) {
      const p = [x0 + (ix + 0.5) * cell, z0 + (iz + 0.5) * cell];
      const edge = p[0] < x0 + grow || p[0] > -x0 - grow || p[1] < z0 + grow || p[1] > -z0 - grow;
      blocked[iz * nx + ix] = edge || polys.some((poly) => polyDist(p, poly) < grow) ? 1 : 0;
    }
  }

  const cellOf = (x, z) => {
    const ix = Math.floor((x - x0) / cell), iz = Math.floor((z - z0) / cell);
    return ix < 0 || iz < 0 || ix >= nx || iz >= nz ? -1 : iz * nx + ix;
  };
  const centre = (c) => [x0 + ((c % nx) + 0.5) * cell, z0 + (Math.floor(c / nx) + 0.5) * cell];
  const freeCell = (c, extra) => c >= 0 && !blocked[c] && !(extra && extra.has(c));
  const isFree = (p, extra) => freeCell(cellOf(p[0], p[1]), extra);

  function lineFree(a, b, extra) {
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const steps = Math.max(1, Math.ceil(d / (cell * 0.4)));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      if (!isFree([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], extra)) return false;
    }
    return true;
  }

  // nearest free cell centre, searched ring by ring so ties resolve the same way every time
  function nearestFree(p, extra, maxRing = 40) {
    if (isFree(p, extra)) return [p[0], p[1]];
    const ix = Math.floor((p[0] - x0) / cell), iz = Math.floor((p[1] - z0) / cell);
    for (let r = 1; r <= maxRing; r++) {
      let best = null, bd = Infinity;
      for (let dz = -r; dz <= r; dz++) {
        for (let dx = -r; dx <= r; dx++) {
          if (Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue;
          const cx = ix + dx, cz = iz + dz;
          if (cx < 0 || cz < 0 || cx >= nx || cz >= nz) continue;
          const c = cz * nx + cx;
          if (!freeCell(c, extra)) continue;
          const q = centre(c), d = Math.hypot(q[0] - p[0], q[1] - p[1]);
          if (d < bd - 1e-9) { bd = d; best = q; }
        }
      }
      if (best) return best;
    }
    return null;
  }

  // A* scratch, reused between searches
  const g = new Float64Array(n), from = new Int32Array(n), stamp = new Uint32Array(n), closed = new Uint32Array(n);
  let gen = 0;
  const heap = [];
  const push = (f, c) => {
    heap.push([f, c]);
    let i = heap.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heap[p][0] < heap[i][0] || (heap[p][0] === heap[i][0] && heap[p][1] <= heap[i][1])) break;
      [heap[p], heap[i]] = [heap[i], heap[p]]; i = p;
    }
  };
  const pop = () => {
    const top = heap[0], last = heap.pop();
    if (heap.length) {
      heap[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1, r = l + 1;
        let m = i;
        const less = (a, b) => heap[a][0] < heap[b][0] || (heap[a][0] === heap[b][0] && heap[a][1] < heap[b][1]);
        if (l < heap.length && less(l, m)) m = l;
        if (r < heap.length && less(r, m)) m = r;
        if (m === i) break;
        [heap[m], heap[i]] = [heap[i], heap[m]]; i = m;
      }
    }
    return top;
  };
  const NB = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, 1, Math.SQRT2], [-1, -1, Math.SQRT2]];

  /** Route from a to b as waypoints ending exactly at b, or null when b cannot be reached. */
  function findPath(a, b, extra) {
    const goal = cellOf(b[0], b[1]);
    if (!freeCell(goal, extra)) return null;
    let start = cellOf(a[0], a[1]);
    if (!freeCell(start, extra)) {
      const s = nearestFree(a, extra, 8);
      if (!s) return null;
      start = cellOf(s[0], s[1]);
    }
    if (lineFree(a, b, extra)) return [[b[0], b[1]]];
    gen++;
    heap.length = 0;
    const gx = goal % nx, gz = Math.floor(goal / nx);
    const h = (c) => { const dx = Math.abs((c % nx) - gx), dz = Math.abs(Math.floor(c / nx) - gz); return Math.max(dx, dz) + (Math.SQRT2 - 1) * Math.min(dx, dz); };
    g[start] = 0; from[start] = -1; stamp[start] = gen;
    push(h(start), start);
    let found = false;
    while (heap.length) {
      const [, c] = pop();
      if (closed[c] === gen) continue;
      closed[c] = gen;
      if (c === goal) { found = true; break; }
      const cx = c % nx, cz = Math.floor(c / nx);
      for (const [dx, dz, cost] of NB) {
        const x = cx + dx, z = cz + dz;
        if (x < 0 || z < 0 || x >= nx || z >= nz) continue;
        const nc = z * nx + x;
        if (!freeCell(nc, extra) || closed[nc] === gen) continue;
        if (dx && dz && (!freeCell(cz * nx + x, extra) || !freeCell(z * nx + cx, extra))) continue; // no corner cutting
        const ng = g[c] + cost;
        if (stamp[nc] !== gen || ng < g[nc]) { stamp[nc] = gen; g[nc] = ng; from[nc] = c; push(ng + h(nc), nc); }
      }
    }
    if (!found) return null;
    const cells = [];
    for (let c = goal; c !== -1; c = from[c]) cells.push(centre(c));
    cells.reverse();
    cells[cells.length - 1] = [b[0], b[1]];
    // string pulling: keep only the waypoints a straight walk cannot skip
    const out = [];
    let cur = a, i = 0;
    while (i < cells.length - 1) {
      let j = cells.length - 1;
      while (j > i + 1 && !lineFree(cur, cells[j], extra)) j--;
      out.push(cells[j]); cur = cells[j]; i = j;
    }
    if (!out.length) out.push([b[0], b[1]]);
    return out;
  }

  return { cell, nx, nz, x0, z0, blocked, cellOf, centre, isFree, lineFree, nearestFree, findPath };
}

export function routeLength(from, route) {
  let d = 0, p = from;
  for (const q of route) { d += Math.hypot(q[0] - p[0], q[1] - p[1]); p = q; }
  return d;
}
