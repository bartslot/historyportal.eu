// Two questions asked of every house beyond a town's plan, thousands of times: is this point near a line (a street, a bank), and does
// it lie in the water. Both look only at the few edges near the point; walking them all was more than half of the town's work.

/** Metres across one cell of nearLines. */
const CELL = 50;

/**
 * Whether a point is nearer than w metres to any of the lines.
 * @param {Array<[number[], number[], number]>} segs [a, b, w]: from a to b, local metres [x, z]
 * @returns {(x: number, z: number) => boolean}
 */
export function nearLines(segs) {
  const grid = new Map(), cell = (gx, gz) => gx * 1e6 + gz, at = (v) => Math.floor(v / CELL);
  for (const [a, b, w] of segs) {
    for (let gx = at(Math.min(a[0], b[0]) - w); gx <= at(Math.max(a[0], b[0]) + w); gx++) {
      for (let gz = at(Math.min(a[1], b[1]) - w); gz <= at(Math.max(a[1], b[1]) + w); gz++) {
        const k = cell(gx, gz);
        if (!grid.has(k)) grid.set(k, []);
        grid.get(k).push(a[0], a[1], b[0], b[1], w);
      }
    }
  }
  return (x, z) => {
    const e = grid.get(cell(at(x), at(z)));
    if (e) for (let i = 0; i < e.length; i += 5) {
      const dx = e[i + 2] - e[i], dz = e[i + 3] - e[i + 1];
      const t = Math.max(0, Math.min(1, ((x - e[i]) * dx + (z - e[i + 1]) * dz) / (dx * dx + dz * dz || 1)));
      if (Math.hypot(x - e[i] - t * dx, z - e[i + 1] - t * dz) < e[i + 4]) return true;
    }
    return false;
  };
}

/** Metres from north to south of one band of insideRings. */
const BAND = 8;

/**
 * Whether a point lies in rings (even-odd, so a hole counts as one). The edges are kept by bands from north to south, and only the
 * point's own band is looked at: a river of thousands of edges is much to walk for every house.
 * @param {number[][][]} rings local metres
 * @returns {(x: number, z: number) => boolean}
 */
export function insideRings(rings) {
  const bands = new Map();
  for (const r of rings) {
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
      const [ax, az] = r[i], [bx, bz] = r[j];
      if (az === bz) continue;   // (level with the point: never crossed)
      for (let k = Math.floor(Math.min(az, bz) / BAND); k <= Math.floor(Math.max(az, bz) / BAND); k++) {
        if (!bands.has(k)) bands.set(k, []);
        bands.get(k).push(ax, az, bx, bz);
      }
    }
  }
  return (x, z) => {
    const e = bands.get(Math.floor(z / BAND));
    let c = false;
    if (e) for (let i = 0; i < e.length; i += 4) if ((e[i + 1] > z) !== (e[i + 3] > z) && x < ((e[i + 2] - e[i]) * (z - e[i + 1])) / (e[i + 3] - e[i + 1]) + e[i]) c = !c;
    return c;
  };
}
