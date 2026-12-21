import { describe, it, expect } from 'vitest';
import { frameStats } from '../metrics.js';

describe('market readout', () => {
  it('counts frames and long stalls from render times', () => {
    const t = Array.from({ length: 61 }, (_, i) => i / 60);
    t.push(t.at(-1) + 0.2);   // one 200 ms stall
    const s = frameStats(t);
    expect(s.medianMs).toBeCloseTo(16.67, 1);
    expect(s.over100).toBe(1);
    expect(s.p95Ms).toBeLessThan(20);
  });
});
