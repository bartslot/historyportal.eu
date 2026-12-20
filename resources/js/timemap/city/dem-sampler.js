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

/**
 * @param {string} url the city's terrain.pmtiles (Terrarium, webp)
 * @param {[number, number, number, number]} bbox W S E N to cover
 * @param {number} zoom the archive's highest zoom
 * @returns {Promise<((lng: number, lat: number) => number|null)>} bilinear height in metres, null outside
 */
export async function loadDemSampler(url, bbox, zoom = 14) {
  const archive = new PMTiles(url);
  const n = 2 ** zoom;
  const [x0, x1] = [Math.floor(lon2x(bbox[0], n)), Math.floor(lon2x(bbox[2], n))];
  const [y0, y1] = [Math.floor(lat2y(bbox[3], n)), Math.floor(lat2y(bbox[1], n))];
  const tiles = new Map();
  const jobs = [];
  for (let x = x0; x <= x1; x++) {
    for (let y = y0; y <= y1; y++) {
      jobs.push(archive.getZxy(zoom, x, y).then((r) => (r?.data ? decode(r.data) : null)).then((t) => { if (t) tiles.set(`${x}/${y}`, t); }));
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
  return (lng, lat) => {
    // pixel centres, then bilinear between the four around the point
    const s = tiles.values().next().value?.size || 256;
    const px = lon2x(lng, n) * s - 0.5, py = lat2y(lat, n) * s - 0.5;
    const fx = px - Math.floor(px), fy = py - Math.floor(py);
    const g = (dx, dy) => at((Math.floor(px) + dx + 0.5) / s, (Math.floor(py) + dy + 0.5) / s);
    const a = g(0, 0), b = g(1, 0), c = g(0, 1), d = g(1, 1);
    if (a === null || b === null || c === null || d === null) return a ?? b ?? c ?? d;
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy;
  };
}
