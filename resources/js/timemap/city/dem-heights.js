// Heights read from decoded elevation tiles (dem-sampler.js fetches and decodes them): apart from the fetching, so the worker that
// builds a town (town-worker.js) asks the very same heights of the same tiles.

export const lon2x = (lng, n) => ((lng + 180) / 360) * n;
export const lat2y = (lat, n) => ((1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI) / 2) * n;

/** One zoom's tiles as a bilinear sampler (null outside them). */
function zoomSampler({ zoom, tiles }) {
  const n = 2 ** zoom;
  const at = (px, py) => {
    const tx = Math.floor(px), ty = Math.floor(py);
    const t = tiles.get(`${tx}/${ty}`);
    if (!t) return null;
    const ix = Math.min(t.size - 1, Math.max(0, Math.floor((px - tx) * t.size)));
    const iy = Math.min(t.size - 1, Math.max(0, Math.floor((py - ty) * t.size)));
    const v = t.h[iy * t.size + ix];
    return Number.isNaN(v) ? null : v;   // a pixel dropped as a spike (terrarium-decode.js dropSpikes) is missing
  };
  const s = tiles.values().next().value?.size || 256;
  /** The lowest pixel of the 4 x 4 round the point: MapLibre drapes a tile as a mesh two pixels to a cell, so the ground
   *  it draws at a point is a blend of the pixels that far round it, never lower than the lowest of them. */
  const lowest = (lng, lat) => {
    const px = Math.floor(lon2x(lng, n) * s - 0.5), py = Math.floor(lat2y(lat, n) * s - 0.5);
    const tx = Math.floor(px / s), ty = Math.floor(py / s), ix = px - tx * s, iy = py - ty * s;
    const t = tiles.get(`${tx}/${ty}`);
    if (t && t.size === s && ix >= 1 && iy >= 1 && ix <= s - 3 && iy <= s - 3) {   // the usual case: all in one tile
      let lo = Infinity;
      for (let y = iy - 1; y <= iy + 2; y++) for (let x = ix - 1, r = y * s; x <= ix + 2; x++) { const v = t.h[r + x]; if (v < lo) lo = v; }   // NaN (a dropped spike) is never < lo
      return lo === Infinity ? null : lo;
    }
    let lo = null;
    for (let dy = -1; dy <= 2; dy++) for (let dx = -1; dx <= 2; dx++) {
      const h = at((px + dx + 0.5) / s, (py + dy + 0.5) / s);
      if (h !== null && (lo === null || h < lo)) lo = h;
    }
    return lo;
  };
  const sample = (lng, lat) => {
    // pixel centres, then bilinear between the four around the point
    const px = lon2x(lng, n) * s - 0.5, py = lat2y(lat, n) * s - 0.5;
    const fx = px - Math.floor(px), fy = py - Math.floor(py);
    const g = (dx, dy) => at((Math.floor(px) + dx + 0.5) / s, (Math.floor(py) + dy + 0.5) / s);
    const a = g(0, 0), b = g(1, 0), c = g(0, 1), d = g(1, 1);
    if (a === null || b === null || c === null || d === null) return a ?? b ?? c ?? d;
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy;
  };
  sample.lowest = lowest;
  return sample;
}

/**
 * The heights of a town over several zooms, finest first (dem-sampler.js loadDemSampler says what each part answers).
 * @param {Array<{zoom: number, tiles: Map<string, {h: Float32Array, size: number}>}>} parts
 */
export function heightSampler(parts) {
  const samplers = parts.map(zoomSampler);
  const fine = samplers[0];
  const sample = (lng, lat) => fine(lng, lat);
  /** Where the archive's top zoom has no tile (a close patch that ends), the next coarser zoom's height: MapLibre drapes that
   *  one there too. The Via Appia beyond the patch fell back to the Colosseum's height and sank 12-50 m into its ground. */
  sample.coarser = (lng, lat) => {
    for (const f of samplers) { const h = f(lng, lat); if (h !== null) return h; }
    return null;
  };
  sample.low = (lng, lat) => {
    let lo = null;
    for (const f of samplers) { const h = f.lowest(lng, lat); if (h !== null && (lo === null || h < lo)) lo = h; }
    return lo;
  };
  return sample;
}

/**
 * How a town's build asks for its ground (map-landmarks.js and town-work.js alike).
 * @param {object} data plan.json @param {ReturnType<typeof heightSampler>} dem
 * @param {number[]|null} bbox W S E N within which its pack knows land from sea; null: everywhere
 */
export function townHeights(data, dem, bbox = null) {
  const base = dem(...data.origin) ?? 0;
  // where the archive's top zoom has no tile, the next coarser zoom's height (coarser), not the origin's; the roofs beyond the
  // plan (groundFar) keep the finest alone, whose null there ends them
  const at = dem.coarser ?? dem;
  return {
    groundAt: (lng, lat) => {
      const h = at(lng, lat);
      if (data.style) return h === null ? base : Math.max(0, h);   // its own water is drawn: low land is land
      return h === null || h <= 0.5 ? base : h;
    },
    groundFar: bbox ? (lng, lat) => (lng > bbox[0] && lng < bbox[2] && lat > bbox[1] && lat < bbox[3] ? dem(lng, lat) : null) : dem,
    lowAt: dem.low ?? null,
  };
}
