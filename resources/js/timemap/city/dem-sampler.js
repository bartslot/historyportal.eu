// The street's own ground heights, read straight from the city's elevation archive at one zoom.
// MapLibre's queryTerrainElevation only knows tiles it has drawn (or their loaded parents): after a
// jump to zoom 18 a house a few hundred metres off screen got 0 m and was buried. This reads the same
// Terrarium tiles MapLibre drapes at that zoom, so the houses stand where the drawn ground is.
import { PMTiles } from 'pmtiles';

const lon2x = (lng, n) => ((lng + 180) / 360) * n;
const lat2y = (lat, n) => ((1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI) / 2) * n;

async function decode(bytes) {
  const bmp = await createImageBitmap(new Blob([bytes], { type: 'image/webp' }));
  const canvas = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(bmp.width, bmp.height) : Object.assign(document.createElement('canvas'), { width: bmp.width, height: bmp.height });
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(bmp, 0, 0);
  const { data, width, height } = ctx.getImageData(0, 0, bmp.width, bmp.height);
  const h = new Float32Array(width * height);
  for (let i = 0; i < h.length; i++) h[i] = data[i * 4] * 256 + data[i * 4 + 1] + data[i * 4 + 2] / 256 - 32768;
  return { h, size: width };
}

/** One zoom's tiles over the bbox, as a bilinear sampler (null outside them). */
async function zoomSampler(archive, bbox, zoom) {
  const n = 2 ** zoom;
  const [x0, x1] = [Math.floor(lon2x(bbox[0], n)), Math.floor(lon2x(bbox[2], n))];
  const [y0, y1] = [Math.floor(lat2y(bbox[3], n)), Math.floor(lat2y(bbox[1], n))];
  const tiles = new Map();
  const jobs = [];
  for (let x = x0; x <= x1; x++) {
    for (let y = y0; y <= y1; y++) {
      // a tile that will not decode is tried once more, then left out (null there), not the whole sampler
      const one = () => archive.getZxy(zoom, x, y).then((r) => (r?.data ? decode(r.data) : null));
      jobs.push(one().catch(one).catch(() => null).then((t) => { if (t) tiles.set(`${x}/${y}`, t); }));
    }
  }
  await Promise.all(jobs);
  const at = (px, py) => {
    const tx = Math.floor(px), ty = Math.floor(py);
    const t = tiles.get(`${tx}/${ty}`);
    if (!t) return null;
    const ix = Math.min(t.size - 1, Math.max(0, Math.floor((px - tx) * t.size)));
    const iy = Math.min(t.size - 1, Math.max(0, Math.floor((py - ty) * t.size)));
    return t.h[iy * t.size + ix];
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
      for (let y = iy - 1; y <= iy + 2; y++) for (let x = ix - 1, r = y * s; x <= ix + 2; x++) lo = Math.min(lo, t.h[r + x]);
      return lo;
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
 *   bilinear height in metres at `zoom`, null outside; .low: the lowest the drawn ground can be there. MapLibre drapes
 *   the far ground of a view along the street from coarser tiles (a zoom or more under this one for each doubling of the
 *   distance; towards the horizon of a view along the street as coarse as zoom 6), smoother than these, and lower than
 *   them on a hill top or a ridge: a house stood on these heights a kilometre off then floated over the drawn hill, up
 *   to 25 m (Bart 12-21: "some houses in mid air").
 */
export async function loadDemSampler(url, bbox, zoom = 14, coarser = 8) {
  const archive = new PMTiles(url);
  const zooms = [];
  for (let z = zoom; z >= Math.max(0, zoom - coarser); z--) zooms.push(z);
  const samplers = await Promise.all(zooms.map((z) => zoomSampler(archive, bbox, z)));
  const fine = samplers[0];
  const sample = (lng, lat) => fine(lng, lat);
  sample.low = (lng, lat) => {
    let lo = null;
    for (const f of samplers) { const h = f.lowest(lng, lat); if (h !== null && (lo === null || h < lo)) lo = h; }
    return lo;
  };
  return sample;
}
