import * as THREE from 'three';

// The washes are made of value noise: some twenty of them to a pixel, and each worked out the hash of its cell's four corners again.
// That was the most of what a frame of a town costs (Mac, check 53: a roof in one flat colour costs 0.1 ms, drawn 3.9). The
// corners now stand in a table, four to a texel, so a noise is one look-up and the blend, exact as before; it repeats after 256
// cells, further than one eye sees of any of them.

const N = 256;
let table = null;

/** The four corners of every cell of 256 by 256, as bytes: at (x, y), (x + 1, y), (x, y + 1), (x + 1, y + 1). */
export function noiseCells() {
  const fr = (v) => v - Math.floor(v), at = new Uint8Array(N * N), out = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let a = fr(x * 0.1031), b = fr(y * 0.1031), c = a;
    const d = a * (b + 33.33) + b * (c + 33.33) + c * (a + 33.33);
    a += d; b += d; c += d;
    at[y * N + x] = Math.min(255, Math.floor(fr((a + b) * c) * 256));
  }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const r = (x + 1) % N, u = ((y + 1) % N) * N;
    out.set([at[y * N + x], at[y * N + r], at[u + x], at[u + r]], (y * N + x) * 4);
  }
  return out;
}

/** The uniform all of a town's materials share. */
export function noiseUniform() {
  if (!table) { table = new THREE.DataTexture(noiseCells(), N, N, THREE.RGBAFormat, THREE.UnsignedByteType); table.needsUpdate = true; }
  return { value: table };
}

/** GLSL: value noise, 0..1. @param {string} name */
export const noiseGlsl = (name = 'vnoise') => /* glsl */`
uniform sampler2D uNoise;
float ${name}(vec2 p) {
  vec2 i = floor(p), f = p - i;
  f = f * f * (3.0 - 2.0 * f);
  vec4 c = texelFetch(uNoise, ivec2(i) & 255, 0);
  c.xy = mix(c.xz, c.yw, f.x);
  return mix(c.x, c.y, f.y);
}`;
