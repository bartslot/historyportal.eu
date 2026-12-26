// hand.js (look army r1, shape): the town leans and sags a little, but stays grounded, closed, and inside its lots.
import { describe, it, expect, afterEach } from 'vitest';
import { handField, bendBuilding, jitterLot, overK, openingJitter, LOOK } from '../hand.js';
import { buildHouse, seeded } from '../house-kit.js';

const saved = { ...LOOK.shape };
afterEach(() => Object.assign(LOOK.shape, saved));

const lot = (o = {}) => ({ id: 't', floors: 4, seed: 7, polygon: [[0, 0], [10, 0], [10, 14], [0, 14]], front: [5, 0], shared: [], ...o });

describe('hand-made shape', () => {
  it('moves nothing at the ground, and only a little at the top', () => {
    for (let i = 0; i < 200; i++) {
      const x = i * 7.3, z = i * -3.1;
      const g = handField(x, 20, z, 20);
      expect(Math.hypot(...g)).toBeLessThan(1e-9);
      const t = handField(x, 20 + 16, z, 20);
      expect(Math.hypot(t[0], t[2])).toBeLessThanOrEqual(16 * LOOK.shape.lean * Math.SQRT2 + 1e-9);
      expect(Math.abs(t[1])).toBeLessThanOrEqual(LOOK.shape.sag + 1e-9);
    }
  });

  it('bends two houses that share a wall alike along it: no gap opens between neighbours', () => {
    const a = buildHouse(lot({ shared: [1] }), 0, null, seeded(7));
    const b = buildHouse(lot({ id: 'u', seed: 9, polygon: [[10, 0], [20, 0], [20, 14], [10, 14]], front: [15, 0], shared: [3] }), 0, null, seeded(9));
    // the corner both houses stand on, at the street (x 10, z 0): every height where both have a vertex there
    const at = (h) => { const m = new Map(); for (let i = 0; i < h.positions.length; i += 3) if (Math.abs(h.positions[i] - 10) < 1e-6 && Math.abs(h.positions[i + 2]) < 1e-6) m.set(h.positions[i + 1].toFixed(3), i); return m; };
    const ia = at(a), ib = at(b);
    const common = [...ia.keys()].filter((k) => ib.has(k) && Number(k) > 1);
    expect(common.length).toBeGreaterThan(0);
    bendBuilding(a, 0); bendBuilding(b, 0);
    for (const k of common) {
      const i = ia.get(k), j = ib.get(k);
      expect(Math.hypot(a.positions[i] - b.positions[j], a.positions[i + 1] - b.positions[j + 1], a.positions[i + 2] - b.positions[j + 2])).toBeLessThan(0.01);
    }
  });

  it('leaves the town as it was when off', () => {
    LOOK.shape.on = 0;
    const h = buildHouse(lot(), 0, null, seeded(7));
    const before = h.positions.slice();
    bendBuilding(h, 0);
    expect(h.positions).toEqual(before);
    expect(jitterLot(lot().polygon, lot())).toEqual(lot().polygon);
    expect(overK(7, 1)).toBe(1);
    expect(openingJitter(1, 2, 3, 0.9, 1.4)).toEqual([0, 0, 0]);
  });

  it('pulls only free corners, and only inwards', () => {
    const ring = [[0, 0], [12, 0], [12, 9], [0, 9]];
    const j = jitterLot(ring, { shared: [1] });
    // corners 1 and 2 touch the shared edge 1: they stay
    expect(j[1]).toEqual(ring[1]);
    expect(j[2]).toEqual(ring[2]);
    for (const [x, z] of j) { expect(x).toBeGreaterThanOrEqual(-1e-9); expect(x).toBeLessThanOrEqual(12 + 1e-9); expect(z).toBeGreaterThanOrEqual(-1e-9); expect(z).toBeLessThanOrEqual(9 + 1e-9); }
    const moved = j.filter((p, i) => p !== ring[i]).length;
    expect(moved).toBeGreaterThan(0);
    for (let i = 0; i < 4; i++) expect(Math.hypot(j[i][0] - ring[i][0], j[i][1] - ring[i][1])).toBeLessThanOrEqual(LOOK.shape.corner + 1e-9);
  });

  it('keeps every built house closed: each bent vertex still meets its twins', () => {
    const h = buildHouse(lot(), 0, null, seeded(7), { detail: 1 });
    const key = (i, P) => `${P[i].toFixed(4)},${P[i + 1].toFixed(4)},${P[i + 2].toFixed(4)}`;
    const groups = new Map();
    for (let i = 0; i < h.positions.length; i += 3) { const k = key(i, h.positions); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(i); }
    bendBuilding(h, 0);
    for (const ids of groups.values()) for (const i of ids) expect(Math.hypot(h.positions[i] - h.positions[ids[0]], h.positions[i + 1] - h.positions[ids[0] + 1], h.positions[i + 2] - h.positions[ids[0] + 2])).toBeLessThan(1e-4);
  });
});
