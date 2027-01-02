import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { streetMeshSteps, pavingOf, KERB_M, mainWay } from '../street-mesh.js';
import { STYLES } from '../styles.js';
import { createCityUniforms } from '../wash-material.js';

const planOf = (c) => JSON.parse(fs.readFileSync(`public/map-cities/${c}/plan.json`, 'utf8'));
const localOf = ([lng0, lat0]) => { const kx = 111320 * Math.cos((lat0 * Math.PI) / 180); return ([lng, lat]) => [(lng - lng0) * kx, -(lat - lat0) * 110574]; };
const run = (steps) => { let r = steps.next(), n = 0; while (!r.done) { r = steps.next(); n++; } return [r.value, n]; };

describe('the drawn streets', () => {
  it('raises a walk in Rome only: no source gives another of the towns one', () => {
    expect(pavingOf(null)).toEqual({ kind: 0, raised: true });
    for (const s of Object.values(STYLES)) expect(pavingOf(s.ground).raised).toBe(false);
    expect(pavingOf(STYLES.venice.ground).kind).toBe(3);
    expect(pavingOf(STYLES.cairo.ground).kind).toBe(5);
  });

  it('knows the road from the walk, in one light mesh made in steps', () => {
    const plan = planOf('rome'), local = localOf(plan.origin);
    const [mesh, steps] = run(streetMeshSteps(plan, local, () => 0, createCityUniforms(), null));
    expect(steps).toBeGreaterThan(50);
    expect(mesh.userData.triangles).toBeLessThan(20000);
    expect(mesh.userData.bytes).toBeLessThan(16e6);
    let walks = 0, right = 0;
    for (const poly of plan.sidewalk.coordinates.slice(0, 60)) {
      const r = poly[0].map(local);
      for (let i = 1; i < r.length; i++) {   // the middle of the walk is by its own outline: a step in from an edge either way
        const mx = (r[i][0] + r[i - 1][0]) / 2, mz = (r[i][1] + r[i - 1][1]) / 2, dx = r[i][0] - r[i - 1][0], dz = r[i][1] - r[i - 1][1], L = Math.hypot(dx, dz);
        if (L < 1.5) continue;
        const a = mesh.userData.stepUp(mx - (dz / L) * 0.7, mz + (dx / L) * 0.7), b = mesh.userData.stepUp(mx + (dz / L) * 0.7, mz - (dx / L) * 0.7);
        walks++; if (Math.max(a, b) > KERB_M) right++;
      }
    }
    expect(walks).toBeGreaterThan(100);
    expect(right / walks).toBeGreaterThan(0.95);
    expect(mesh.userData.stepUp(1e5, 1e5)).toBe(0);
    mesh.userData.dispose();
  }, 90000);

  it('has nothing to draw without a street, and finds the way the walls run', () => {
    expect(run(streetMeshSteps({}, (p) => p, () => 0, createCityUniforms(), null))[0]).toBe(null);
    const a = 0.3, c = Math.cos(a), s = Math.sin(a), box = [[0, 0], [10, 0], [10, 4], [0, 4], [0, 0]].map(([x, y]) => [x * c - y * s, x * s + y * c]);
    expect(mainWay([box])).toBeCloseTo(a, 5);
  });
});
