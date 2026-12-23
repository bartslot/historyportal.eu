// The street's own ground heights, read straight from the city's elevation archive at one zoom.
// MapLibre's queryTerrainElevation only knows tiles it has drawn (or their loaded parents): after a
// jump to zoom 18 a house a few hundred metres off screen got 0 m and was buried. This reads the same
// Terrarium tiles MapLibre drapes at that zoom, so the houses stand where the drawn ground is.
// Step 15 (Bart 12-21, "we still have the tower houses"): the tiles are decoded by a webp decoder of our own
// (terrarium-decode.js), in a worker where there is one, never through a canvas: Brave's fingerprint protection nudged
// pixels read back from a canvas, and one red value off by one put a spot 256 m off.
import { PMTiles } from 'pmtiles';

const lon2x = (lng, n) => ((lng + 180) / 360) * n;
const lat2y = (lat, n) => ((1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI) / 2) * n;

// One worker decodes every tile; without workers (tests, an old browser) the page decodes them itself.
let worker = null, workerFailed = false, nextId = 1;
const waiting = new Map();
const decodeInWorker = (bytes, at) => {
  if (!worker && !workerFailed) {
    try {
      worker = new Worker(new URL('./dem-worker.js', import.meta.url), { type: 'module' });
      worker.onmessage = ({ data }) => {
        const w = waiting.get(data.id);
        if (!w) return;
        waiting.delete(data.id);
        if (data.error) w.reject(new Error(data.error)); else w.resolve({ h: data.h, size: data.size, dropped: data.dropped });
      };
      worker.onerror = (e) => {
        // the worker itself would not start: the page decodes from now on, and the tiles asked of it are asked again
        workerFailed = true;
        worker = null;
        for (const w of waiting.values()) w.reject(e instanceof Error ? e : new Error('dem worker failed'));
        waiting.clear();
      };
    } catch (_) {
      workerFailed = true;
      worker = null;
    }
  }
  if (!worker) return null;
  const id = nextId++;
  return new Promise((resolve, reject) => {
    waiting.set(id, { resolve, reject });
    worker.postMessage({ id, bytes, ...at }, [bytes]);
  });
};

/** A Terrarium webp tile as heights, never through a canvas. */
async function decode(bytes, at = {}) {
  if (typeof Worker !== 'undefined') {
    const copy = bytes.slice(0);   // the worker takes its own copy; the original stays for a retry here
    const inWorker = decodeInWorker(copy, at);
    if (inWorker) {
      try { return await inWorker; } catch (_) { /* decoded here below */ }
    }
  }
  const [{ decodeTerrarium }, { default: wasm }] = await Promise.all([import('./terrarium-decode.js'), import('@jsquash/webp/codec/dec/webp_dec.wasm?url')]);
  return decodeTerrarium(bytes, { ...at, wasm });
}

// Decoded tiles by archive, zoom and place: the same tiles are not decoded twice (a city reopened, a second sampler).
const tileCache = new Map();
const CACHE_TILES = 256;
const tileOf = (archive, key, z, x, y, decodeFn) => {
  const k = `${key}|${z}/${x}/${y}`;
  let t = tileCache.get(k);
  if (!t) {
    // a tile that will not decode is tried once more, then left out (null there), not the whole sampler
    const one = () => archive.getZxy(z, x, y).then((r) => (r?.data ? decodeFn(r.data, { z, y }) : null));
    t = one().catch(one).catch(() => null);
    tileCache.set(k, t);
    if (tileCache.size > CACHE_TILES) tileCache.delete(tileCache.keys().next().value);
  }
  return t;
};

/** One zoom's tiles over the bbox, as a bilinear sampler (null outside them). */
async function zoomSampler(archive, bbox, zoom, key, decodeFn, report) {
  const n = 2 ** zoom;
  const [x0, x1] = [Math.floor(lon2x(bbox[0], n)), Math.floor(lon2x(bbox[2], n))];
  const [y0, y1] = [Math.floor(lat2y(bbox[3], n)), Math.floor(lat2y(bbox[1], n))];
  const tiles = new Map();
  const jobs = [];
  for (let x = x0; x <= x1; x++) {
    for (let y = y0; y <= y1; y++) {
      jobs.push(tileOf(archive, key, zoom, x, y, decodeFn).then((t) => {
        if (!t) return;
        tiles.set(`${x}/${y}`, t);
        if (t.dropped) report(zoom, x, y, t.dropped);
      }));
    }
  }
  await Promise.all(jobs);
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
 * @param {string} url the city's terrain.pmtiles (Terrarium, webp)
 * @param {[number, number, number, number]} bbox W S E N to cover
 * @param {number} zoom the archive's highest zoom
 * @param {number} [coarser] how many zooms under `zoom` the map may still drape further off (see low below)
 * @returns {Promise<((lng: number, lat: number) => number|null) & {low: (lng: number, lat: number) => number|null}>}
 *   bilinear height in metres at `zoom`, null outside; .coarser: the same, or where `zoom` has no tile there the next coarser
 *   zoom's that has one (null only outside them all); .low: the lowest the drawn ground can be there. MapLibre drapes
 *   the far ground of a view along the street from coarser tiles (a zoom or more under this one for each doubling of the
 *   distance; towards the horizon of a view along the street as coarse as zoom 6), smoother than these, and lower than
 *   them on a hill top or a ridge: a house stood on these heights a kilometre off then floated over the drawn hill, up
 *   to 25 m (Bart 12-21: "some houses in mid air").
 */
export async function loadDemSampler(url, bbox, zoom = 14, coarser = 8, { source = null, decode: decodeFn = decode } = {}) {
  const archive = new PMTiles(source ?? url);
  const zooms = [];
  for (let z = zoom; z >= Math.max(0, zoom - coarser); z--) zooms.push(z);
  let dropped = 0;
  const report = (z, x, y, n) => {
    if (!dropped) console.warn(`[dem-sampler] ${n} impossible heights dropped in tile ${z}/${x}/${y} (and any more below)`);
    dropped += n;
  };
  const key = typeof url === 'string' ? url : source?.getKey?.() ?? 'dem';
  const samplers = await Promise.all(zooms.map((z) => zoomSampler(archive, bbox, z, key, decodeFn, report)));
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
  /** How many pixels were dropped as impossible (terrarium-decode.js dropSpikes): 0 on a clean decode. */
  sample.dropped = () => dropped;
  return sample;
}
