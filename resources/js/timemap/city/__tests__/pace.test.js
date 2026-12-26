// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { pacer } from '../pace.js';

/** How many turns it takes to do `steps` steps of `ms` each, where every turn waits `frame` ms. */
const turns = async (steps, ms, frame) => {
  let t = 0, n = 0;
  const rest = pacer({ now: () => t, pause: async () => { t += frame; n++; } });
  for (let i = 0; i < steps; i++) { t += ms; await rest(); }
  return n;
};
describe('work between the frames', () => {
  it('keeps to a few ms where the frames are quick', async () => { expect(await turns(100, 1, 8)).toBe(20); });
  it('takes bigger bites where a frame takes long', async () => {
    expect(await turns(100, 1, 400)).toBeLessThan(4);
  });
});
