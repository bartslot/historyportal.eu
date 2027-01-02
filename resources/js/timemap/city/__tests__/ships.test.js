import { describe, expect, it } from 'vitest';
import { clothAt, hullSection, oarsIn, rippleOf, sailsOf, sharesOf, slack, strakes } from '../ships.js';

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
  it('lays the oars in a boat on the sand, their length along it, and leaves the boat', () => {
    const box = [0, 0, 0, 6, 0, 0, 0, 1, 1], blade = [2, -1.4, 1.9, 2.5, -1.4, 1.9, 2.2, 0.4, 1.4], shaft = [2.2, -0.1, 1.6, 2.28, -0.1, 1.6, 2.24, 3, 0.7];
    const pos_ = [...box, ...box.map((v, j) => (j % 3 === 0 ? 6 - v : v)), ...blade, ...shaft], laid = oarsIn(pos_, ['hull', 'hull', 'hull', 'hull']), pts = [...laid.values()];
    expect(pts).toHaveLength(6);
    const wide = (j) => Math.max(...pts.map((p) => p[j])) - Math.min(...pts.map((p) => p[j]));
    expect(wide(0)).toBeGreaterThan(4);
    expect(wide(1)).toBeLessThan(0.5);
    expect(Math.min(...pts.map((p) => p[1]))).toBeGreaterThan(0.2);
  });
});

it('a fleet goes to the graphics chip in groups, every ship once and in its order', () => {
  const fleet = [5, 5, 3, 20, 1, 9].map((triangles, k) => ({ triangles, k }));
  expect(sharesOf(fleet, 10).map((g) => g.map((h) => h.k))).toEqual([[0, 1], [2], [3], [4, 5]]);
  expect(sharesOf([])).toEqual([]);
});

it('the hull at the waterline leaves out the oars that reach over it', () => {
  // two planks 3 m out along 12 m, and an oar's end that dips in at 7 m
  const wall = (x0, x1, z) => [x0, -1, z, x1, -1, z, x0, 1, z, x0, 1, z, x1, -1, z, x1, 1, z];
  const steps = Array.from({ length: 12 }, (_, i) => [...wall(i, i + 1, 3), ...wall(i, i + 1, -3)]).flat();
  const tris = [...steps, 5, -1, 7, 5.2, -1, 7, 5, 1, 6.8];
  const cut = hullSection({ tris, part: new Array(tris.length / 9).fill('hull'), length: 12, mid: 6 });
  expect(Math.max(...cut.map(([, z]) => Math.abs(z)))).toBeCloseTo(3);
});

it('the dark under a hull is a step deeper than its own water', () => {
  expect(rippleOf('#646464')).toBe('#565656');
  expect(rippleOf()).toMatch(/^#[0-9a-f]{6}$/);
});
