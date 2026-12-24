import { describe, expect, it } from 'vitest';
import { clothAt, sailsOf, slack, strakes } from '../ships.js';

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

describe('the lines of a ship', () => {
  it('lets a rope hang between its ends, and leaves a mast alone', () => {
    const rope = slack([[0, 5, 0, 10, 5, 0, 10, 5.05, 0]]), ys = rope.flatMap((t) => [t[1], t[4], t[7]]);
    expect(rope.length).toBeGreaterThan(4);
    expect(Math.min(...ys)).toBeCloseTo(5 - 0.35, 1);
    expect(rope.some((t) => [0, 3, 6].some((j) => Math.hypot(t[j], t[j + 1] - 5, t[j + 2]) < 1e-6))).toBe(true);
    const mast = [[0, 0, 0, 0, 10, 0, 0.05, 10, 0]];
    expect(slack(mast)).toEqual(mast);
  });
  it('draws a plank where a level goes through the hull, and only there', () => {
    const wall = [0, 0, 0, 4, 0, 0, 0, 2, 0];
    expect(strakes(wall, ['hull'], [1])).toHaveLength(6);
    expect(strakes(wall, ['hull'], [3])).toHaveLength(0);
    expect(strakes(wall, ['sail'], [1])).toHaveLength(0);
  });
});
