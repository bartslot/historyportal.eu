// "Can we create rules in our script that we can't have buildings inside of each other?" The footprints keep the rule already
// (no-overlap.test.js); this one is for what stands out over them: a jettied front and a roof may not cut through the neighbour's.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildVernacular } from '../vernacular.js';
import { styleOf } from '../styles.js';
import { jitterLot } from '../hand.js';
import { seeded, lotMetrics } from '../house-kit.js';
import { MAT } from '../wash-material.js';
import { planLocal, cityIndex, jutRoom, besideOf, roofReach, roofWalls, clipConvex, ringArea, wallClearance, LANE_AIR } from '../no-overlap.js';
import { sortSides, seenSides, groupSeen, GROUPS } from '../house-sides.js';

const planOf = (city) => JSON.parse(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), `../../../../../public/map-cities/${city}/plan.json`), 'utf8'));
const housesOf = (city) => {
  const plan = planOf(city), style = styleOf(plan.style), local = planLocal(plan.origin), index = cityIndex(plan);
  const top = new Map(plan.lots.map((l) => [l.id, (l.floors || 2) * 3.2 + 4.4]));
  return plan.lots.map((l) => {
    const lot = { ...l, polygon: jitterLot(l.polygon.map(local), l), front: local(l.front) };
    const clear = wallClearance(lot, index, (it) => top.get(it.id) ?? Infinity);
    if (clear) lot.clear = clear;
    lot.jut = jutRoom(lot, lotMetrics(lot).street, index);
    lot.beside = besideOf(lot, index, roofReach(style));
    return { id: l.id, h: buildVernacular(lot, 0, null, seeded(l.seed ?? 1), { detail: 0 }, style) };
  });
};
/** The roof faces of a house seen from above: ring and height. */
const roofOf = ({ positions: p, normals, mats, triangles }) => {
  const out = [];
  for (let i = 0; i < triangles; i++) {
    if (mats[i * 3] !== MAT.roof || Math.abs(normals[i * 9 + 1]) < 0.2) continue;
    const [a, b, c] = [0, 3, 6].map((k) => [p[i * 9 + k], p[i * 9 + k + 1], p[i * 9 + k + 2]]);
    const u = b.map((v, k) => v - a[k]), w = c.map((v, k) => v - a[k]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    const ring = [a, b, c].map((q) => [q[0], q[2]]);
    if (Math.abs(n[1]) < 1e-6 || Math.abs(ringArea(ring)) < 0.02) continue;
    if (ringArea(ring) < 0) ring.reverse();
    out.push({ ring, y: (x, z) => a[1] - (n[0] * (x - a[0]) + n[2] * (z - a[2])) / n[1] });
  }
  return out;
};
/** Pairs of houses whose roofs pass through each other: one above the other here and below it there. */
const crossings = (houses) => {
  const all = houses.map(({ id, h }) => { const faces = roofOf(h), xs = faces.flatMap((f) => f.ring.map((q) => q[0])), zs = faces.flatMap((f) => f.ring.map((q) => q[1])); return { id, faces, box: [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)] }; }).sort((a, b) => a.box[0] - b.box[0]);
  const out = [];
  all.forEach((a, i) => {
    for (let j = i + 1; j < all.length && all[j].box[0] <= a.box[2]; j++) {
      const b = all[j];
      if (a.box[1] > b.box[3] || b.box[1] > a.box[3]) continue;
      let area = 0, lo = Infinity, hi = -Infinity;
      for (const p of a.faces) for (const q of b.faces) {
        const c = clipConvex(p.ring, q.ring), s = c.length > 2 ? Math.abs(ringArea(c)) : 0;
        if (s < 1e-3) continue;
        area += s;
        for (const [x, z] of c) { const d = p.y(x, z) - q.y(x, z); lo = Math.min(lo, d); hi = Math.max(hi, d); }
      }
      if (area > 0.1 && lo < -0.05 && hi > 0.05) out.push([a.id, b.id, area]);
    }
  });
  return out;
};

describe('roofs of neighbours', () => {
  // before the rule: Paris 130 pairs, Venice 14. What is left are slivers where a plan's own lots stand askew
  it.each([['paris', 3], ['venice', 0]])('do not cut through one another: %s', (city, most) => {
    const cut = crossings(housesOf(city));
    expect(cut.length, JSON.stringify(cut)).toBeLessThanOrEqual(most);
    for (const c of cut) expect(c[2], JSON.stringify(cut)).toBeLessThan(0.5);
  }, 120000);

  it('end half way to the house next door', () => {
    const [w] = roofWalls([[0, 0], [6, 0], [6, 8], [0, 8]], [[[6.4, 0], [12, 0], [12, 8], [6.4, 8]]]);
    expect(w.a[0]).toBeCloseTo(6.2, 5);
    expect(w.n[0]).toBeCloseTo(-1, 5);
  });

  it('and a front steps out over a lane only as far as leaves air between the two', () => {
    const lots = [{ id: 'a', polygon: [[0, 0], [6, 0], [6, 8], [0, 8]] }, { id: 'b', polygon: [[0, 10.4], [6, 10.4], [6, 18], [0, 18]] }];
    const index = { hits: (ring) => lots.filter((l) => l.id === 'b' && Math.max(...ring.map((p) => p[1])) > 10.4).map((l) => ({ item: l, id: l.id })) };
    const room = jutRoom(lots[0], 2, index);
    expect(room).toBeGreaterThan(0.6);
    expect(2 * room + LANE_AIR).toBeLessThanOrEqual(2.41);
  });
});

describe('the hidden sides of a house (house-sides.js)', () => {
  const house = housesOf('paris').slice(0, 1)[0].h, { house: sorted, ends } = sortSides(house);
  it('are sorted without losing a triangle', () => {
    expect(ends).toHaveLength(GROUPS);
    expect(ends[GROUPS - 1]).toBe(house.triangles);
    const sum = (a) => a.reduce((s, v) => s + v, 0);
    expect(sum(sorted.positions)).toBeCloseTo(sum(house.positions), 0);
  });
  it('leave out no triangle that faces the eye', () => {
    const p = sorted.positions, nn = sorted.normals;
    let mx = 0, mz = 0;
    for (let i = 0; i < p.length; i += 3) { mx += p[i]; mz += p[i + 2]; }
    mx /= p.length / 3; mz /= p.length / 3;
    let r = 0;
    for (let i = 0; i < p.length; i += 3) r = Math.max(r, Math.hypot(p[i] - mx, p[i + 2] - mz));
    for (let k = 0; k < 24; k++) {
      const D = 20 + k * 12, a = k * 0.7, ex = mx + Math.cos(a) * D, ez = mz + Math.sin(a) * D, bits = seenSides(ex - mx, ez - mz, r);
      for (let g = 0; g < GROUPS / 2 - 1; g++) {
        if (groupSeen(bits, g, true)) continue;
        for (let i = g ? ends[g - 1] : 0; i < ends[g]; i++) {
          if (Math.abs(nn[i * 9 + 1]) > 0.05) continue;
          expect(nn[i * 9] * (ex - p[i * 9]) + nn[i * 9 + 2] * (ez - p[i * 9 + 2])).toBeLessThan(0.05 * D);
        }
      }
    }
  });
});
