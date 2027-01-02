// Terrarium elevation tiles (webp) turned into heights WITHOUT a canvas (Bart 12-21, "we still have the tower houses").
// The old path drew the tile into a canvas and read its pixels back (getImageData). Brave's fingerprint protection
// ("farbling") nudges some of the pixels a page reads back from a canvas: one red value off by one puts that spot 256 m
// up or down, and a house whose walls reach the lowest ground round it (lot.podium, lot.deep) stood 226 m tall. A webp
// decoder of its own (libwebp in WebAssembly, @jsquash/webp, Apache-2.0) reads the same bytes in every browser. Rome's
// tiles are lossless webp (VP8L), so it gives exactly the pixels Chromium's canvas gave (scripts/city/check-dem-decode.mjs
// and city/__tests__/terrarium-decode.test.js prove it, tile by tile).
//
// Loaded only with the city look: dem-sampler.js imports this lazily, in a worker where it can (static imports only, so
// the worker bundles as one file).
// The decoder's WebAssembly is handed in (wasm below): its bundled URL by the worker and dem-sampler.js (a Vite `?url`
// import, which plain node cannot load), the compiled module by tests and scripts.
import webpDecode, { init as initWebp } from '@jsquash/webp/decode.js';

/** Metres from a Terrarium pixel. */
export const terrarium = (r, g, b) => r * 256 + g + b / 256 - 32768;

/** Heights from RGBA pixels. */
export function heightsFromRGBA(data, width, height) {
  const h = new Float32Array(width * height);
  for (let i = 0; i < h.length; i++) h[i] = terrarium(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]);
  return h;
}

export const SPIKE_M = 60;
/** How far a pixel may stand off its neighbours: SPIKE_M, plus a slope of 1 in 1 across the pixel (mountains far out). */
export const spikeStep = (pixelM) => SPIKE_M + (Number.isFinite(pixelM) ? pixelM : 0);
/** Ground metres per pixel of tile y at a zoom (Web Mercator, `size` pixels across). */
export const pixelMetres = (z, y, size) => {
  const n = 2 ** z, lat = Math.atan(Math.sinh(Math.PI * (1 - (2 * (y + 0.5)) / n)));
  return (40075016.7 * Math.cos(lat)) / n / size;
};
/**
 * Defence in depth only (the decoder above is the fix): a pixel that stands more than `maxStep` metres off the middle
 * of its neighbours is not ground anybody could stand on (at zoom 14 about 67 m within one 7 m pixel). It is set to
 * NaN, missing, never clamped to a guess. A real step (the 48 m wall of a building in a surface model) stands between
 * its neighbours, so the median of the eight round it stays within the step; the corner of one has the three beside it.
 * @param {Float32Array} h heights, row by row, changed in place
 * @param {number} size pixels across (square)
 * @returns {number} how many pixels were dropped
 */
export function dropSpikes(h, size, maxStep = SPIKE_M) {
  const bad = [];
  const nb = new Float64Array(8);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const v = h[y * size + x];
      if (!Number.isFinite(v)) continue;
      let n = 0;
      for (let dy = -1; dy <= 1; dy++) {
        const yy = y + dy;
        if (yy < 0 || yy >= size) continue;
        for (let dx = -1; dx <= 1; dx++) {
          const xx = x + dx;
          if ((!dx && !dy) || xx < 0 || xx >= size) continue;
          const w = h[yy * size + xx];
          if (Number.isFinite(w)) nb[n++] = w;
        }
      }
      if (n < 3) continue;
      // quick out: within maxStep of the lowest and the highest neighbour, it cannot be a spike
      let lo = Infinity, hi = -Infinity;
      for (let k = 0; k < n; k++) { if (nb[k] < lo) lo = nb[k]; if (nb[k] > hi) hi = nb[k]; }
      if (v >= lo - maxStep && v <= hi + maxStep && hi - lo <= maxStep) continue;
      const s = Array.from(nb.subarray(0, n)).sort((a, b) => a - b);
      const med = n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
      if (Math.abs(v - med) <= maxStep) continue;
      // the corner of a cliff stands alone against five of the eight, but with the three on its own side: Florence's archive
      // ends its hills in the level ground it is filled up with (terrain.py), 160 m down, and its corners were taken for spikes
      let own = 0;
      for (let k = 0; k < n; k++) if (Math.abs(v - nb[k]) <= maxStep) own++;
      if (own < 3) bad.push(y * size + x);
    }
  }
  for (const i of bad) h[i] = NaN;
  return bad.length;
}

let decoder = null;
/**
 * The webp decoder, set up once from `wasm`: in a browser the URL of webp_dec.wasm in the bundle, in node (tests,
 * scripts) the compiled module (WebAssembly.compile of node_modules/@jsquash/webp/codec/dec/webp_dec.wasm).
 * @param {WebAssembly.Module|string} wasm
 */
export function webpDecoder(wasm) {
  if (!decoder) {
    if (!wasm) return Promise.reject(new Error('terrarium-decode: no WebAssembly given for the webp decoder'));
    decoder = (async () => {
      let module = wasm;
      if (typeof module === 'string' || module instanceof URL) {
        const res = await fetch(module);
        module = WebAssembly.compileStreaming && /wasm/.test(res.headers.get('content-type') || '')
          ? await WebAssembly.compileStreaming(res) : await WebAssembly.compile(await res.arrayBuffer());
      }
      await initWebp(module);
      return webpDecode;
    })();
    decoder.catch(() => { decoder = null; });
  }
  return decoder;
}

/**
 * A Terrarium webp tile as heights, impossible spikes dropped (NaN).
 * @param {ArrayBuffer} bytes
 * @param {{z?: number, y?: number, wasm?: WebAssembly.Module|string}} [at] the tile's zoom and row (for its pixel size), and
 *   the decoder's WebAssembly (webpDecoder; only needed the first time)
 * @returns {Promise<{h: Float32Array, size: number, dropped: number}>}
 */
export async function decodeTerrarium(bytes, { z, y, wasm } = {}) {
  const decode = await webpDecoder(wasm);
  const { data, width, height } = await decode(bytes);
  const h = heightsFromRGBA(data, width, height);
  const dropped = width === height ? dropSpikes(h, width, spikeStep(Number.isFinite(z) ? pixelMetres(z, y, width) : NaN)) : 0;
  return { h, size: width, dropped };
}
