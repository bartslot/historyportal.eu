import { describe, it, expect } from 'vitest';
import { SKYLINES, skylineOf } from '../skyline.js';
import { waterShadeSteps } from '../water-shade.js';
import { grassPatches, tornRing, yardMarksSteps, kitchenBedsSteps, treeKey, treeShade } from '../yard-marks.js';
import { drain } from '../ground-style.js';

const highest = (city, k) => { const s = skylineOf(city); let m = 0; for (let i = 0; i < 360; i++) m = Math.max(m, s[i * 4 + k]); return m; };

describe('the skyline', () => {
  it('has a whole compass for every city, and no hills in a plain', () => {
    for (const city of Object.keys(SKYLINES)) {
      expect(SKYLINES[city].length).toBe(3);
      for (const row of SKYLINES[city]) expect(row.replace(/(.)\((\d+)\)/g, (_, c, n) => c.repeat(+n)).length, city).toBe(360);
    }
    for (const k of [0, 1, 2]) { expect(highest('babylon', k)).toBe(0); expect(highest('baghdad', k)).toBe(0); }
    expect(highest('florence', 1)).toBeGreaterThan(3);
    expect(highest('venice', 0)).toBeGreaterThan(1);       // the Alps
    expect(highest('venice', 2)).toBe(0);
    expect(highest('nowhere', 0)).toBe(0);
  });
});

describe('shadows on the water', () => {
  const m = 1 / 111320, square = (x0, y0, x1, y1) => [[[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]].map(([x, y]) => [x * m, y * m])];
  const data = { origin: [0, 0], shadows: { type: 'MultiPolygon', coordinates: [square(-30, 0, -10, 20), square(-10, 0, 40, 20), square(60, -36, 70, -30), square(60, 44, 70, 50)] },   // (the last two: open water round the edge)
    shadow_edge: { type: 'MultiLineString', coordinates: [square(-30, 0, 40, 20)[0]] } };
  const water = { features: [{ properties: { kind: 'area' }, geometry: { type: 'Polygon', coordinates: square(0, -40, 90, 60) } }] };
  it('wobbles the edge on the water and leaves the ground\'s as it is', () => {
    const r = drain(waterShadeSteps(data, water, 0));
    const dry = r.shadows.features.find((f) => f.properties.wet === 0), wet = r.shadows.features.find((f) => f.properties.wet === 1);
    expect(dry.geometry.coordinates[0]).toEqual(data.shadows.coordinates[0]);
    const xy = (f) => f.geometry.coordinates.flat(2), top = xy(wet).filter(([x]) => x > 10 * m && x < 30 * m).map(([, y]) => y / m), off = [Math.max(...top) - 20];
    expect(Math.max(...off)).toBeGreaterThan(0.5);
    expect(Math.max(...off)).toBeLessThan(4);
    expect(r.strokes.features.some((f) => f.geometry.coordinates.length > 2)).toBe(true);
    // one that lies over the shore is parted along it: the ground's colour ends where the water begins
    expect(Math.max(...xy(dry).map(([x]) => x / m))).toBeLessThan(0.1);
    expect(Math.min(...xy(wet).map(([x]) => x / m))).toBeGreaterThan(-0.1);
  });
  it('has nothing to do where no shadow falls on it', () => {
    expect(drain(waterShadeSteps({ ...data, shadows: { type: 'MultiPolygon', coordinates: [square(-30, 0, -10, 20)] } }, water, 0))).toBe(null);
    expect(drain(waterShadeSteps(data, { features: [] }, 0))).toBe(null);
  });
});

describe('the yards', () => {
  it('leaves the flat wash clear between its marks, and fills the kitchen beds', () => {
    const alpha = (t) => { let clear = 0; for (let i = 3; i < t.data.length; i += 4) if (!t.data[i]) clear++; return clear / (t.width * t.height); };
    const yard = alpha(drain(yardMarksSteps(128)));
    expect(yard).toBeGreaterThan(0.05);
    expect(yard).toBeLessThan(0.8);
    expect(alpha(drain(kitchenBedsSteps(256)))).toBe(0);
  });
  it('throws a shade under every palm, to the south-east', () => {
    const g = treeShade([{ lng: 0, lat: 0, species: 'palm', height_m: 10 }, { lng: 0, lat: 0, species: 'fig' }]);
    expect(g.coordinates.length).toBe(2);
    const star = g.coordinates[1][0], mean = star.reduce((a, p) => [a[0] + p[0] / star.length, a[1] + p[1] / star.length], [0, 0]);
    expect(mean[0]).toBeGreaterThan(0);
    expect(mean[1]).toBeLessThan(0);
    expect(treeShade([])).toBe(null);
    const palms = [1, 2].map((lng) => ({ lng, lat: 0, species: 'palm', height_m: 10 }));
    expect(treeShade(palms, new Set([treeKey(palms[1])])).coordinates).toHaveLength(treeShade([palms[1]]).coordinates.length);
  });
  it('lays the grass in patches that stay on their ground, out of the courts, and are never twice the same', () => {
    const d = 0.004, ring = [[-d, -d], [d, -d], [d, d], [-d, d], [-d, -d]], blots = grassPatches(ring, [0, 0], 0.6), size = (b) => Math.hypot(b[0][0][0] - b[0][20][0], b[0][0][1] - b[0][20][1]);
    expect(blots.length).toBeGreaterThan(60);
    expect(blots.flat(2).every(([x, y]) => Math.abs(x) <= d && Math.abs(y) <= d)).toBe(true);
    expect(new Set(blots.map((b) => size(b).toFixed(11))).size).toBe(blots.length);
    expect(grassPatches(ring, [0, 0], 0.6)).toEqual(blots);
    const court = { type: 'Polygon', coordinates: [[[-d, -d], [0, -d], [0, d], [-d, d], [-d, -d]]] };
    expect(grassPatches(ring, [0, 0], 0.6, 46, 0, court).flat(2).every(([x]) => x >= 0)).toBe(true);
  });
  it('tears the edge of the grass outward only', () => {
    const d = 0.004, torn = tornRing([[-d, -d], [d, -d], [d, d], [-d, d], [-d, -d]], [0, 0], 16), off = torn.map(([x, y]) => (Math.max(Math.abs(x), Math.abs(y)) - d) * 111000);
    expect(torn[0]).toEqual(torn[torn.length - 1]);
    expect(Math.min(...off)).toBeGreaterThan(-0.01);
    expect(Math.max(...off)).toBeLessThan(16.5);
    expect(Math.max(...off) - Math.min(...off)).toBeGreaterThan(5);
  });
});
