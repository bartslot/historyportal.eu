import { expect, it } from 'vitest';
import { patchesSteps } from '../yard-marks.js';

const run = (g) => { let r; do r = g.next(); while (!r.done); return r.value; };
const box = (h) => [[-h, -h], [h, -h], [h, h], [-h, h], [-h, -h]].map(([x, y]) => [12 + x, 42 + y]);
const data = { origin: [12, 42], clear: { type: 'Polygon', coordinates: [box(0.001)] } };

it('washes on the open ground: brown and pale everywhere, grass only where a town asks for it, the same each time', () => {
  const a = run(patchesSteps(data, { ring: box(0.004), grass: 0.7, wide: box(0.008) }));
  const count = (f, k) => f.features.find((x) => x.properties.k === k)?.geometry.coordinates.length ?? 0;
  expect(count(a.ring, 'brown')).toBeGreaterThan(20);
  expect(count(a.ring, 'grass')).toBeGreaterThan(20);
  expect(count(a.wide, 'pale')).toBeGreaterThan(20);
  expect(count(a.wide, 'ground')).toBe(1);
  expect(count(run(patchesSteps(data, { ring: box(0.004) })).ring, 'grass')).toBe(0);
  expect(run(patchesSteps(data, { ring: box(0.004), grass: 0.7, wide: box(0.008) }))).toEqual(a);
});
