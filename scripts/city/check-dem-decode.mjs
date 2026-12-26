#!/usr/bin/env node
// Proves the canvas-free Terrarium decoder (resources/js/timemap/city/terrarium-decode.js) gives exactly the heights the old
// canvas path gave in Chromium, for every tile of a city's terrain.pmtiles (step 15, Bart 12-21: "we still have the tower
// houses"; Brave's canvas farbling nudged the read-back pixels).
//
//   node scripts/city/check-dem-decode.mjs [public/map-cities/rome/terrain.pmtiles] [--record]
//
// It decodes each tile in node with the WebAssembly decoder, then in headless Chromium through createImageBitmap + canvas
// getImageData (the old dem-sampler.js decode), and compares the heights pixel by pixel. --record writes the per-tile
// checksums of the canvas heights to city/__tests__/fixtures/<city>-terrain-canvas.json, which terrarium-decode.test.js
// checks the node decode against. Set CHROMIUM to a Chromium binary if Playwright's own is not installed.
import fs from 'node:fs';
import path from 'node:path';
import { PMTiles } from 'pmtiles';
import { decodeTerrarium, heightsFromRGBA, dropSpikes } from '../../resources/js/timemap/city/terrarium-decode.js';

const file = process.argv.slice(2).find((a) => !a.startsWith('--')) ?? 'public/map-cities/rome/terrain.pmtiles';
const record = process.argv.includes('--record');
const city = path.basename(path.dirname(file));

class FileSource {
  constructor(p) { this.b = fs.readFileSync(p); this.p = p; }
  getKey() { return this.p; }
  async getBytes(o, l) { const s = this.b.subarray(o, o + l); return { data: s.buffer.slice(s.byteOffset, s.byteOffset + s.byteLength) }; }
}
/** FNV-1a over the heights' bytes (NaN as written). */
export const checksum = (h) => {
  const b = new Uint8Array(h.buffer, h.byteOffset, h.byteLength);
  let x = 0x811c9dc5;
  for (let i = 0; i < b.length; i++) { x ^= b[i]; x = Math.imul(x, 0x01000193) >>> 0; }
  return x.toString(16).padStart(8, '0');
};

const lon2x = (lng, n) => ((lng + 180) / 360) * n;
const lat2y = (lat, n) => ((1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI) / 2) * n;
const archive = new PMTiles(new FileSource(file));
const hdr = await archive.getHeader();
const wasm = await WebAssembly.compile(fs.readFileSync('node_modules/@jsquash/webp/codec/dec/webp_dec.wasm'));
const tiles = [];
for (let z = hdr.minZoom; z <= hdr.maxZoom; z++) {
  const n = 2 ** z;
  for (let x = Math.floor(lon2x(hdr.minLon, n)); x <= Math.floor(lon2x(hdr.maxLon, n)); x++) {
    for (let y = Math.floor(lat2y(hdr.maxLat, n)); y <= Math.floor(lat2y(hdr.minLat, n)); y++) {
      const r = await archive.getZxy(z, x, y);
      if (!r?.data) continue;
      const bytes = new Uint8Array(r.data);
      const kind = String.fromCharCode(...bytes.subarray(12, 16));
      const t = await decodeTerrarium(r.data.slice(0), { z, y, wasm });   // sets the decoder up with the module above
      const raw = await (await import('@jsquash/webp/decode.js')).default(r.data.slice(0));
      // the guard's own check: on a clean decode it drops nothing
      const plain = heightsFromRGBA(raw.data, raw.width, raw.height);
      const alpha = raw.data.every((v, i) => i % 4 !== 3 || v === 255);
      tiles.push({ z, x, y, kind, size: t.size, dropped: t.dropped, alpha, node: plain, bytes: Buffer.from(bytes).toString('base64') });
    }
  }
}
console.log(`${tiles.length} tiles (tile type ${hdr.tileType}, ${[...new Set(tiles.map((t) => t.kind))].join(' ')}), zooms ${hdr.minZoom}-${hdr.maxZoom}`);

const { chromium } = await import('playwright');
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined });
const page = await browser.newPage();
let same = 0, diff = 0, worst = 0;
const out = {};
for (const t of tiles) {
  const canvas = await page.evaluate(async (b64) => {
    const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    const bmp = await createImageBitmap(new Blob([bytes], { type: 'image/webp' }));
    const c = new OffscreenCanvas(bmp.width, bmp.height);
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(bmp, 0, 0);
    return Array.from(ctx.getImageData(0, 0, bmp.width, bmp.height).data);
  }, t.bytes);
  const h = new Float32Array(t.node.length);
  for (let i = 0; i < h.length; i++) h[i] = canvas[i * 4] * 256 + canvas[i * 4 + 1] + canvas[i * 4 + 2] / 256 - 32768;
  let px = 0;
  for (let i = 0; i < h.length; i++) if (h[i] !== t.node[i]) { px++; worst = Math.max(worst, Math.abs(h[i] - t.node[i])); }
  if (px) { diff++; console.log(`  ${t.z}/${t.x}/${t.y}: ${px} pixels differ`); } else same++;
  out[`${t.z}/${t.x}/${t.y}`] = { sum: checksum(h), size: t.size, min: Math.min(...h), max: Math.max(...h) };
}
await browser.close();
const spikes = tiles.reduce((n, t) => n + t.dropped, 0);
console.log(`canvas (Chromium) vs WebAssembly (node): ${same} tiles identical, ${diff} differ${diff ? `, worst ${worst} m` : ''}`);
console.log(`lossless (VP8L): ${tiles.filter((t) => t.kind === 'VP8L').length}/${tiles.length}; opaque: ${tiles.filter((t) => t.alpha).length}/${tiles.length}; spike guard dropped ${spikes} pixels`);
if (record) {
  const dst = `resources/js/timemap/city/__tests__/fixtures/${city}-terrain-canvas.json`;
  fs.writeFileSync(dst, JSON.stringify({ source: file, decoded: 'Chromium createImageBitmap + OffscreenCanvas getImageData', tiles: out }, null, 1) + '\n');
  console.log(`wrote ${dst}`);
}
process.exit(diff || spikes ? 1 : 0);
