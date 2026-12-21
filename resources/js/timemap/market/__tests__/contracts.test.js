import { describe, it, expect } from 'vitest';
import layout from '../market-layout.json';
import { commandError, envelopeError, validateLayout, inside, createClock, rng, CLOCK } from '../contracts.js';

describe('market contract', () => {
  it('accepts the layout fixture, and every stall pickup stands outside its footprint and off the through route', () => {
    expect(() => validateLayout(layout)).not.toThrow();
    for (const s of layout.stalls) {
      expect(inside(s.pickup, s.footprint)).toBe(false);
      for (const q of s.queue) expect(Math.abs(q[1] - layout.throughRoute.z)).toBeGreaterThan(layout.throughRoute.halfWidth);
    }
    expect(inside(layout.hero.start, layout.stalls[0].footprint)).toBe(false);
    // two people reach each other across the counter (arms about 0.7 m each)
    for (const s of layout.stalls) expect(Math.hypot(s.pickup[0] - s.seller[0], s.pickup[1] - s.seller[1])).toBeLessThanOrEqual(1.5);
  });
  it('refuses bad commands without guessing', () => {
    expect(commandError({ kind: 'walk', actor: 'arissa', delta: [3, 0] })).toBeNull();
    expect(commandError({ kind: 'spawn', count: 0 })).toMatch(/1 to 12/);
    expect(commandError({ kind: 'spawn', count: 13 })).toMatch(/1 to 12/);
    expect(commandError({ kind: 'buy', actor: 'arissa', item: 'wine' })).toMatch(/wine/);
    expect(commandError({ kind: 'eval', code: 'x' })).toMatch(/unknown/);
    expect(envelopeError({ id: 'a', scene: 1, tick: -1, command: { kind: 'stop', actor: 'arissa' } })).toMatch(/tick/);
  });
  it('runs fixed steps, caps catch-up and resumes without a jump', () => {
    const c = createClock();
    c.advance(0);
    expect(c.advance(CLOCK.physicsDt * 2 + 1e-6).steps).toBe(2);
    const late = c.advance(10);           // a ten second stall
    expect(late.steps).toBe(CLOCK.maxCatchUp);
    expect(c.dropped).toBeGreaterThan(9.8);
    c.resume(100);
    expect(c.advance(100 + CLOCK.physicsDt + 1e-6).steps).toBe(1);
  });
  it('gives the same numbers for the same seed', () => {
    const a = rng(210), b = rng(210), c = rng(211);
    const x = [a(), a(), a()];
    expect([b(), b(), b()]).toEqual(x);
    expect(c()).not.toBe(x[0]);
  });
});
