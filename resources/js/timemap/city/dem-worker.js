// Decodes the city's Terrarium tiles off the main thread (terrarium-decode.js): {id, bytes, z, y} in, {id, h, size, dropped}
// or {id, error} out, the heights handed over without a copy.
import { decodeTerrarium } from './terrarium-decode.js';
import wasm from '@jsquash/webp/codec/dec/webp_dec.wasm?url';

self.onmessage = async ({ data: { id, bytes, z, y } }) => {
  try {
    const t = await decodeTerrarium(bytes, { z, y, wasm });
    self.postMessage({ id, h: t.h, size: t.size, dropped: t.dropped }, [t.h.buffer]);
  } catch (e) {
    self.postMessage({ id, error: String(e?.message || e) });
  }
};
