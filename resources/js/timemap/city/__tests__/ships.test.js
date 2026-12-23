import { describe, expect, it } from 'vitest';
import { clothAt, sailsOf } from '../ships.js';

// a lateen sail of two triangles on a yard from (0, 0) up to (10, 10), its loose corner at (12, 1); the yard is a spar
const pos = [0, 0, 0, 10, 10, 0, 6, 0.5, 0, 6, 0.5, 0, 10, 10, 0, 12, 1, 0], sails = sailsOf(pos, ['sail', 'sail'], [0, 0, 0.1, 10, 10, 0.1]);

describe('the sails of a ship', () => {
  it('are one cloth where their triangles meet, hung from the side along a spar', () => {
    expect(sails).toHaveLength(1);
    expect(sails[0].corners.size).toBe(4);
    expect(sails[0].yard.map((p) => p.join()).sort()).toEqual(['0,0,0', '10,10,0']);
  });
  it('lie on the yard when furled, are gone when ashore, and stay as they are when set', () => {
    const p = clothAt(sails, 'furled', [12, 1, 0]);
    expect(Math.abs(p[0] - p[1]) / Math.SQRT2).toBeLessThan(0.7);
    expect(clothAt(sails, 'bare', [12, 1, 0])).toBeNull();
    expect(clothAt(sails, 'set', [12, 1, 0])).toEqual([12, 1, 0]);
    expect(clothAt(sails, 'one', [12, 1, 0])).toEqual([12, 1, 0]);   // the only sail is also the small one
  });
});
