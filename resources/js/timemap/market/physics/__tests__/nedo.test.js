// The pretrained NeDO proposer on the package's CPU reference backend (no WebGPU in tests): it must move
// the awning's vertices in a gust, keep the pins, and the solver must count real inferences.
import { describe, it, expect } from 'vitest';
import layout from '../../market-layout.json';
import { CLOCK } from '../../contracts.js';
import { createWind } from '../wind.js';
import { createAwning } from '../awning.js';
import { createNedoBackend } from '../nedo-backend.js';

describe('NeDO on the awning (cpu-ref)', () => {
  it('moves visible vertices in a gust, keeps the pins, and reports live inference', async () => {
    const probe = createAwning({ layout });
    const backend = await createNedoBackend({ cloth: probe.cloth, backend: 'cpu-ref' });
    const awning = createAwning({ layout, mode: 'neural', backend, gpu: {} });
    const rest = Float64Array.from(awning.cloth.state.x);
    const wind = createWind({ seed: 210, startX: -8, frontSpeed: 5 });
    wind.setStrength('gust', -1.5);   // the front is at the awning from the first step
    let t = 0, maxMove = 0;
    for (let i = 0; i < 90; i++) {
      t += CLOCK.physicsDt;
      awning.step(CLOCK.physicsDt, wind, t, []);
      const x = awning.cloth.state.x;
      for (let k = 0; k < x.length; k += 3) maxMove = Math.max(maxMove, Math.hypot(x[k] - rest[k], x[k + 1] - rest[k + 1], x[k + 2] - rest[k + 2]));
    }
    const tel = awning.telemetry();
    for (const p of awning.cloth.state.pinned) {
      const k = 3 * p;
      expect(Math.hypot(awning.cloth.state.x[k] - rest[k], awning.cloth.state.x[k + 1] - rest[k + 1], awning.cloth.state.x[k + 2] - rest[k + 2])).toBeLessThan(1e-3);
    }
    console.log('nedo cpu-ref', { inferences: tel.inferenceCount, misses: tel.misses, resets: backend.resets, maxMoveCm: +(maxMove * 100).toFixed(1), label: tel.label });
    expect(tel.inferenceCount).toBeGreaterThan(60);
    expect(maxMove).toBeGreaterThan(0.01);
    // (no bound on the size here: at the test's 20 cm cells NeDO swings far more than at the 5 cm it is run with on the map)
    expect(backend.resets).toBeLessThan(10);
    expect(Number.isFinite(maxMove)).toBe(true);
    backend.dispose();
  }, 300000);
});
