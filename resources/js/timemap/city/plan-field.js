// How far every point round a town lies from its plan (step 11). The plan's lots, streets, squares, gardens, yards and
// landmarks are rasterised on a grid of CELL metres and a distance transform run over it, so the town's ground wash
// (ground-style.js) and the roofs beyond the plan (far-roofs.js) both follow the plan's own ragged outline instead of
// its convex hull: the hull left an empty ring between the plan and the town round it wherever the plan is concave
// (Mac step 10, "the city looks cut off from its surroundings").
// Local metres as street-scene.js has them: x east, z south of plan.json's origin.

/** Grid cell in metres. */
export const FIELD_CELL = 8;

const cache = new WeakMap();

/** Rings of a GeoJSON Polygon / MultiPolygon geometry, or of a bare ring. */
function ringsOf(g) {
  if (!g) return [];
  if (Array.isArray(g)) return [g];
  if (g.type === 'Polygon') return g.coordinates;
  if (g.type === 'MultiPolygon') return g.coordinates.flat();
  return [];
}

/** Even-odd scanline fill of a set of rings (in cells) into `occ`. */
function fillRings(occ, w, h, rings) {
  let y0 = Infinity, y1 = -Infinity;
  for (const r of rings) for (const p of r) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  y0 = Math.max(0, Math.floor(y0)); y1 = Math.min(h - 1, Math.ceil(y1));
  const xs = [];
  for (let y = y0; y <= y1; y++) {
    const yc = y + 0.5;
    xs.length = 0;
    for (const r of rings) {
      for (let i = 0, n = r.length; i < n; i++) {
        const a = r[i], b = r[(i + 1) % n];
        if ((a[1] <= yc) !== (b[1] <= yc)) xs.push(a[0] + ((yc - a[1]) / (b[1] - a[1])) * (b[0] - a[0]));
      }
    }
    xs.sort((p, q) => p - q);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      const xa = Math.max(0, Math.round(xs[k])), xb = Math.min(w - 1, Math.round(xs[k + 1]) - 1);
      for (let x = xa; x <= xb; x++) occ[y * w + x] = 1;
    }
  }
  // a ring thinner than a cell still marks the cells its corners fall in
  for (const r of rings) for (const p of r) {
    const x = Math.floor(p[0]), y = Math.floor(p[1]);
    if (x >= 0 && y >= 0 && x < w && y < h) occ[y * w + x] = 1;
  }
}

/** 1D squared distance transform (Felzenszwalb and Huttenlocher), in place over f with stride. */
function edt1(f, n, d, v, z) {
  let k = 0;
  v[0] = 0; z[0] = -Infinity; z[1] = Infinity;
  for (let q = 1; q < n; q++) {
    let s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
    while (s <= z[k]) { k--; s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); }
    k++; v[k] = q; z[k] = s; z[k + 1] = Infinity;
  }
  k = 0;
  for (let q = 0; q < n; q++) {
    while (z[k + 1] < q) k++;
    d[q] = (q - v[k]) * (q - v[k]) + f[v[k]];
  }
}

/**
 * The plan's distance field, cached per plan.
 * @param {object} data plan.json (origin, lots, landmarks, street, squares, gardens, yard_gardens)
 * @param {{pad?: number}} [opts] pad: metres round the plan's box the field reaches
 * @returns {{x0:number, z0:number, cell:number, w:number, h:number, dist:Float32Array, at:(x:number, z:number) => number,
 *   inside:(x:number, z:number) => boolean, toLngLat:(x:number, z:number) => number[]}}
 */
export function planField(data, opts = {}) {
  const key = data.lots ?? data;
  if (cache.has(key)) return cache.get(key);
  const steps = planFieldSteps(data, opts);
  let r;
  do r = steps.next(); while (!r.done);
  return r.value;
}

/** planField in steps (a yield every few dozen rows), for the ground laid between the frames (ground-style.js). Cached the same. */
export function* planFieldSteps(data, opts = {}) {
  const key = data.lots ?? data;
  if (cache.has(key)) return cache.get(key);
  const pad = opts.pad ?? 1500;
  const [ox, oy] = data.origin;
  const kx = 111320 * Math.cos((oy * Math.PI) / 180), ky = 110574;
  const loc = (p) => [(p[0] - ox) * kx, -(p[1] - oy) * ky];
  const shapes = [];
  for (const l of data.lots ?? []) shapes.push([l.polygon.map(loc)]);
  for (const l of data.landmarks ?? []) if (l.polygon) shapes.push(ringsOf(l.polygon).map((r) => r.map(loc)));
  // the bare yards are left out: near the plan's edge they are wide trodden ground that reads as country from high up,
  // and the town beyond the plan may run into them
  for (const k of ['street', 'squares', 'gardens', 'yard_gardens']) {
    const g = data[k];
    if (!g) continue;
    const polys = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
    for (const poly of polys) shapes.push(poly.map((r) => r.map(loc)));
  }
  // the open ground round Rome's great buildings (plan.json open_ground)
  for (const o of data.open_ground ?? []) for (const poly of o.geometry?.type === 'MultiPolygon' ? o.geometry.coordinates : o.geometry ? [o.geometry.coordinates] : []) shapes.push(poly.map((r) => r.map(loc)));
  let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
  for (const s of shapes) for (const p of s[0] ?? []) { x0 = Math.min(x0, p[0]); z0 = Math.min(z0, p[1]); x1 = Math.max(x1, p[0]); z1 = Math.max(z1, p[1]); }
  if (!Number.isFinite(x0)) { x0 = -250; z0 = -250; x1 = 250; z1 = 250; }
  const cell = FIELD_CELL;
  x0 = Math.floor((x0 - pad) / cell) * cell; z0 = Math.floor((z0 - pad) / cell) * cell;
  const w = Math.ceil((x1 + pad - x0) / cell) + 1, h = Math.ceil((z1 + pad - z0) / cell) + 1;
  const occ = new Uint8Array(w * h);
  for (const s of shapes) fillRings(occ, w, h, s.map((r) => r.map((p) => [(p[0] - x0) / cell, (p[1] - z0) / cell])));
  yield;
  // the squared distance transform, columns then rows
  const INF = 1e12, n = Math.max(w, h);
  const f = new Float64Array(n), d = new Float64Array(n), v = new Int32Array(n), zz = new Float64Array(n + 1);
  const sq = new Float64Array(w * h);
  for (let i = 0; i < w * h; i++) sq[i] = occ[i] ? 0 : INF;
  for (let x = 0; x < w; x++) {
    if (x % 64 === 63) yield;
    for (let y = 0; y < h; y++) f[y] = sq[y * w + x];
    edt1(f, h, d, v, zz);
    for (let y = 0; y < h; y++) sq[y * w + x] = d[y];
  }
  for (let y = 0; y < h; y++) {
    if (y % 64 === 63) yield;
    for (let x = 0; x < w; x++) f[x] = sq[y * w + x];
    edt1(f, w, d, v, zz);
    for (let x = 0; x < w; x++) sq[y * w + x] = d[x];
  }
  const dist = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) dist[i] = Math.sqrt(sq[i]) * cell;
  const field = fieldFrom({ x0, z0, cell, w, h, dist, pad, ox, oy });
  if (cache.has(key)) return cache.get(key);   // made meanwhile, at once, by someone who could not wait
  cache.set(key, field);
  return field;
}

/** A field from its numbers. */
function fieldFrom({ x0, z0, cell, w, h, dist, pad, ox, oy }) {
  const kx = 111320 * Math.cos((oy * Math.PI) / 180), ky = 110574;
  const at = (x, z) => {
    const fx = (x - x0) / cell - 0.5, fz = (z - z0) / cell - 0.5;
    const ix = Math.floor(fx), iz = Math.floor(fz);
    if (ix < 0 || iz < 0 || ix >= w - 1 || iz >= h - 1) return pad * 2;
    const tx = fx - ix, tz = fz - iz, o = iz * w + ix;
    return (dist[o] * (1 - tx) + dist[o + 1] * tx) * (1 - tz) + (dist[o + w] * (1 - tx) + dist[o + w + 1] * tx) * tz;
  };
  return {
    x0, z0, cell, w, h, dist, pad, ox, oy, at,
    inside: (x, z) => at(x, z) < cell * 0.5,
    toLngLat: (x, z) => [ox + x / kx, oy - z / ky],
  };
}
/** A field's numbers alone, to be posted (town-work.js); its own array is copied, for the field lives on. */
export const fieldData = ({ x0, z0, cell, w, h, dist, pad, ox, oy }) => ({ x0, z0, cell, w, h, dist: dist.slice(), pad, ox, oy });
/** The plan's field as another worked it out, kept as if made here. */
export function keepField(data, numbers) {
  const key = data.lots ?? data;
  if (!cache.has(key)) cache.set(key, fieldFrom(numbers));
}
