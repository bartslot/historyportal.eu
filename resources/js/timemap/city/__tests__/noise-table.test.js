import { describe, it, expect } from 'vitest';
import { noiseCells, noiseGlsl, noiseUniform } from '../noise-table.js';
import { createCityUniforms, createWashMaterial } from '../wash-material.js';
import { createLeafMaterial } from '../leaf-material.js';

describe('the table the washes take their noise from', () => {
  it('holds each cell with its neighbours, running on over its edge, and every tone about equally often', () => {
    const c = noiseCells(), at = (x, y, k) => c[((y & 255) * 256 + (x & 255)) * 4 + k];
    let sum = 0;
    for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
      expect(at(x, y, 1) === at(x + 1, y, 0) && at(x, y, 2) === at(x, y + 1, 0) && at(x, y, 3) === at(x + 1, y + 1, 0)).toBe(true);
      sum += at(x, y, 0);
    }
    expect(sum / 65536 / 255).toBeGreaterThan(0.48);
    expect(sum / 65536 / 255).toBeLessThan(0.52);
    const quarters = [0, 0, 0, 0];
    for (let k = 0; k < c.length; k += 4) quarters[c[k] >> 6]++;
    for (const q of quarters) expect(q / 65536).toBeCloseTo(0.25, 1);
  });

  it('is one and the same for all of a town', () => {
    const u = createCityUniforms();
    expect(u.uNoise.value).toBe(noiseUniform().value);
    for (const m of [createWashMaterial(u), createLeafMaterial(u)]) {
      expect(m.uniforms.uNoise.value).toBe(u.uNoise.value);
      expect(m.fragmentShader).toContain(noiseGlsl().trim());
    }
  });
});
