import { describe, it, expect } from 'vitest';
import { groundDrawn } from '../ground-drawn.js';

const centre = { lng: 12.49, lat: 41.89 }, hill = () => 45;

describe('groundDrawn', () => {
  it('waits for the hills the houses stand on', () => {
    expect(groundDrawn(centre, 300, hill, () => null)).toBe(false);   // no terrain at all
    expect(groundDrawn(centre, 300, hill, () => 0)).toBe(false);      // tiles on the way
    expect(groundDrawn(centre, 300, hill, () => 20)).toBe(false);     // a far too coarse parent tile
    expect(groundDrawn(centre, 300, hill, () => 44)).toBe(true);
  });
  it('has nothing to wait for beyond the archive', () => {
    expect(groundDrawn(centre, 300, () => null, () => null)).toBe(true);
  });
});
