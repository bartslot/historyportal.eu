import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { arenaHalf, circusFrame } from '../circus.js';
import { MOST, seatsOf, shareAt } from '../spectators.js';

const plan = JSON.parse(readFileSync(resolve(import.meta.dirname, '../../../../../public/map-cities/rome/plan.json'), 'utf8'));
const seats = seatsOf(plan.circus, plan.origin, () => 0), { o } = circusFrame(plan.circus, plan.origin), t = (plan.circus.bearing * Math.PI) / 180;
const inFrame = ([x, , z]) => { const dx = x - o[0], dz = z - o[1]; return [Math.sin(t) * dx - Math.cos(t) * dz, Math.cos(t) * dx + Math.sin(t) * dz]; };

describe('the people on the seats of the Circus', () => {
  it('fill it without a second draw call', () => {
    expect(seats.length).toBeGreaterThan(15000);
    expect(seats.length).toBeLessThanOrEqual(MOST);
  });
  it('sit in the stands, never on the sand, in the imperial box or in the temple', () => {
    for (const { at } of seats) {
      const [a, b] = inFrame(at), out = a > 0 ? Math.hypot(a, b) : Math.abs(b), box = b < 0 ? plan.circus.pulvinar : plan.circus.sol;
      expect(out).toBeGreaterThan(arenaHalf(plan.circus, Math.min(a, 0)) + 1);
      expect(out).toBeLessThan(plan.circus.half);
      expect(at[1]).toBeGreaterThan(2);
      expect(Math.abs(a - box.a)).toBeGreaterThan(box.width / 2);
    }
  });
  it('are a thinner crowd from far off', () => {
    expect(shareAt(200)).toBe(1);
    expect(shareAt(1000)).toBeLessThan(0.5);
  });
});
