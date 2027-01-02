// @vitest-environment node
// Step 15 (Bart 12-21, "we still have the tower houses"): the elevation tiles are decoded without a canvas, so Brave's
// canvas farbling can no longer move a spot of ground 256 m. The new decoder must give exactly the heights the old canvas
// path gave in Chromium, tile by tile (fixture written by scripts/city/check-dem-decode.mjs --record), and the spike guard
// is a guard only: on clean tiles it leaves the town's ground alone.
import { describe, it, expect, beforeAll } from 'vitest';
import fs from 'node:fs';
import { PMTiles } from 'pmtiles';
import { decodeTerrarium, heightsFromRGBA, dropSpikes, spikeStep, pixelMetres } from '../terrarium-decode.js';
import { loadDemSampler } from '../dem-sampler.js';
import canvas from './fixtures/rome-terrain-canvas.json';

const FILE = 'public/map-cities/rome/terrain.pmtiles';
class FileSource {
  constructor(p) { this.b = fs.readFileSync(p); this.p = p; }
  getKey() { return this.p; }
  async getBytes(o, l) { const s = this.b.subarray(o, o + l); return { data: s.buffer.slice(s.byteOffset, s.byteOffset + s.byteLength) }; }
}
const checksum = (h) => {
  const b = new Uint8Array(h.buffer, h.byteOffset, h.byteLength);
  let x = 0x811c9dc5;
  for (let i = 0; i < b.length; i++) { x ^= b[i]; x = Math.imul(x, 0x01000193) >>> 0; }
  return x.toString(16).padStart(8, '0');
};

let wasm, archive;
beforeAll(async () => {
  wasm = await WebAssembly.compile(fs.readFileSync('node_modules/@jsquash/webp/codec/dec/webp_dec.wasm'));
  archive = new PMTiles(new FileSource(FILE));
});

describe('Terrarium tiles decoded without a canvas (step 15)', () => {
  it('gives the heights Chromium\'s canvas gave, for every tile of Rome\'s terrain', async () => {
    const { decode } = await import('@jsquash/webp/decode.js').then(async (m) => { await m.init(wasm); return { decode: m.default }; });
    const keys = Object.keys(canvas.tiles);
    expect(keys.length).toBe(142);   // 92 before the close patch reached down the Via Appia (2026-12-23)
    for (const k of keys) {
      const [z, x, y] = k.split('/').map(Number);
      const r = await archive.getZxy(z, x, y);
      const bytes = new Uint8Array(r.data);
      expect(String.fromCharCode(...bytes.subarray(12, 16))).toBe('VP8L');   // lossless: every decoder gives the same pixels
      const img = await decode(r.data.slice(0));
      expect(img.width).toBe(canvas.tiles[k].size);
      expect(checksum(heightsFromRGBA(img.data, img.width, img.height)), k).toBe(canvas.tiles[k].sum);
    }
  }, 60000);

  it('the spike guard drops nothing in the town, only the four sea artefacts of the zoom-8 tiles', async () => {
    let dropped = 0;
    for (const k of Object.keys(canvas.tiles)) {
      const [z, x, y] = k.split('/').map(Number);
      const r = await archive.getZxy(z, x, y);
      const t = await decodeTerrarium(r.data, { z, y, wasm });
      if (z >= 9) expect(t.dropped, k).toBe(0);
      dropped += t.dropped;
    }
    expect(dropped).toBe(4);   // -602 and -5301 m pixels in the sea off the coast (not Rome's ground), see check-dem-decode.mjs
  }, 60000);
});

describe('the spike guard (defence in depth)', () => {
  it('drops a pixel a farbled red value put 256 m up or down, and nothing else', () => {
    const size = 64, h = new Float32Array(size * size);
    // a hill with a 30 m wall across it (a building in the surface model): real steps stay
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) h[y * size + x] = 20 + 0.8 * x + 0.5 * y + (x >= 30 && x < 40 ? 30 : 0);
    const clean = h.slice();
    expect(dropSpikes(h, size, spikeStep(pixelMetres(14, 6088, 256)))).toBe(0);
    expect(h).toEqual(clean);
    const hits = [5 * size + 7, 20 * size + 33, 40 * size + 0, 63 * size + 63];
    h[hits[0]] += 256; h[hits[1]] -= 256; h[hits[2]] += 256; h[hits[3]] -= 256;
    expect(dropSpikes(h, size, spikeStep(pixelMetres(14, 6088, 256)))).toBe(hits.length);
    for (let i = 0; i < h.length; i++) {
      if (hits.includes(i)) expect(Number.isNaN(h[i])).toBe(true);
      else expect(h[i]).toBe(clean[i]);
    }
  });

  it('a cliff keeps its corner, one lone pixel and a pair of them do not', () => {
    const size = 16, flat = () => new Float32Array(size * size).fill(77);
    const h = flat();
    for (let y = 0; y <= 8; y++) for (let x = 0; x <= 8; x++) h[y * size + x] = 238;   // Florence, 12/2176/1492: hills that end in a level fill
    expect(dropSpikes(h, size, 88)).toBe(0);
    const one = flat(), two = flat();
    one[5 * size + 5] = 333; two[5 * size + 5] = 333; two[5 * size + 6] = 333;
    expect([dropSpikes(one, size, 88), dropSpikes(two, size, 88)]).toEqual([1, 2]);
  });

  it('a sampler over farbled tiles reads the town\'s ground as over clean ones (a dropped pixel is missing, not a height)', async () => {
    const bbox = [12.485, 41.882, 12.503, 41.894];
    const plain = (bytes, at) => decodeTerrarium(bytes, { ...at, wasm });
    // farbling: every 997th pixel of every tile off by 256 m, as one red value off by one
    const farbled = async (bytes, at) => {
      const { decode } = await import('@jsquash/webp/decode.js').then((m) => ({ decode: m.default }));
      await decodeTerrarium(bytes.slice(0), { ...at, wasm });
      const img = await decode(bytes);
      const h = heightsFromRGBA(img.data, img.width, img.height);
      for (let i = 13; i < h.length; i += 997) h[i] += (i % 2 ? 256 : -256);
      const dropped = dropSpikes(h, img.width, spikeStep(pixelMetres(at.z, at.y, img.width)));
      return { h, size: img.width, dropped };
    };
    const a = await loadDemSampler(FILE, bbox, 14, 8, { source: new FileSource(FILE), decode: plain });
    const b = await loadDemSampler('farbled:' + FILE, bbox, 14, 8, { source: new FileSource(FILE), decode: farbled });
    expect(b.dropped()).toBeGreaterThan(0);
    let worst = 0, worstLow = 0;
    for (let i = 0; i <= 40; i++) for (let j = 0; j <= 40; j++) {
      const lng = bbox[0] + ((bbox[2] - bbox[0]) * i) / 40, lat = bbox[1] + ((bbox[3] - bbox[1]) * j) / 40;
      worst = Math.max(worst, Math.abs(a(lng, lat) - b(lng, lat)));
      worstLow = Math.max(worstLow, Math.abs(a.low(lng, lat) - b.low(lng, lat)));
    }
    // without the guard a point next to a farbled pixel read up to 256 m off; with it a few metres at most (the pixel's
    // neighbour stands in for it), the coarse zooms' lowest ground likewise
    expect(worst).toBeLessThan(12);
    expect(worstLow).toBeLessThan(20);
  }, 60000);

  it('the Via Appia has heights of its own at zoom 14, and past the close patch the next coarser zoom stands in', async () => {
    const bbox = [12.47, 41.80, 12.60, 41.92];
    const dem = await loadDemSampler(FILE, bbox, 14, 8, { source: new FileSource(FILE), decode: (bytes, at) => decodeTerrarium(bytes, { ...at, wasm }) });
    // the tomb of Caecilia Metella (about 54 m) and Casal Rotondo, at the sixth mile, on the patch since 2026-12-23
    const metella = dem(12.5208737, 41.8521846), rotondo = dem(12.5557045, 41.8211042);
    expect(metella).toBeGreaterThan(48);
    expect(metella).toBeLessThan(62);
    expect(rotondo).not.toBeNull();
    // beyond the patch (12.62 E): zoom 14 knows nothing, .coarser answers from the zoom 12 tiles, which the map drapes there
    const off = [12.598, 41.83];
    expect(dem(...off)).toBeNull();
    expect(dem.coarser(...off)).toBeGreaterThan(20);
    expect(dem.coarser(12.5208737, 41.8521846)).toBe(metella);
  }, 60000);
});
