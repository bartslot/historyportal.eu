import { describe, it, expect } from 'vitest';
import { crownField, surfaceAt, pineWood, boughPoints, pineGeometry, cypressGeometry, bushGeometry } from '../foliage.js';
import { seeded } from '../house-kit.js';
import { LEAF, createLeafMaterial } from '../leaf-material.js';

const cards = (g, kind) => {
  const c = g.attributes.aCard, p = g.attributes.position, out = [];
  for (let i = 0; i < c.count; i++) if (c.getW(i) === kind) out.push([p.getX(i), p.getY(i), p.getZ(i), c.getZ(i)]);
  return out;
};

describe('drawn plants', () => {
  it('finds the skin of a crown, also of two balls that melt together', () => {
    const one = crownField([{ c: [0, 0, 0], r: [2, 1, 2] }], 0.05);
    expect(surfaceAt(one, [0, 0, 0], [0, 1, 0], 5)[1]).toBeCloseTo(1, 2);
    expect(surfaceAt(one, [0, 0, 0], [1, 0, 0], 5)[0]).toBeCloseTo(2, 2);
    const two = crownField([{ c: [-1, 0, 0], r: [1, 1, 1] }, { c: [1, 0, 0], r: [1, 1, 1] }], 0.1);
    expect(two([0, 0.2, 0])).toBeLessThan(0);        // the neck between them is filled
  });
  it('is the same for a seed and different for another', () => {
    const a = pineGeometry(1), b = pineGeometry(1), c = pineGeometry(2);
    expect(a.attributes.position.array).toEqual(b.attributes.position.array);
    expect(a.attributes.position.count).not.toBe(c.attributes.position.count);
  });
  it('inks every clump it washes, stays near a metre tall and inside its budget', () => {
    for (const [g, budget] of [[pineGeometry(0), 5500], [pineGeometry(0, 1), 2400], [cypressGeometry(0), 2100], [cypressGeometry(0, 1), 600], [bushGeometry(0), 1100], [bushGeometry(2, true), 1100]]) {
      expect(cards(g, LEAF.ink).length).toBe(cards(g, LEAF.wash).length);
      expect(cards(g, LEAF.wash).length).toBeGreaterThan(80);
      expect(g.userData.triangles).toBeLessThan(budget);
      for (const v of g.attributes.position.array) expect(Number.isFinite(v)).toBe(true);
      const top = Math.max(...cards(g, LEAF.wash).map((q) => q[1]));
      expect(top).toBeGreaterThan(0.85);
      expect(top).toBeLessThan(1.05);
    }
  });
  it('lets no bough of a pine come out of the top or the rim of its crown', () => {
    for (const seed of [0, 1, 2]) for (const level of [0, 1, 2]) {
      const g = pineGeometry(seed, level), wash = cards(g, LEAF.wash);
      const rim = Math.max(...wash.map((q) => Math.hypot(q[0], q[2]))), top = Math.max(...wash.map((q) => q[1]));
      for (const q of [...cards(g, LEAF.limb), ...cards(g, LEAF.twig)]) {
        expect(Math.hypot(q[0], q[2])).toBeLessThan(rim);
        expect(q[1]).toBeLessThan(top - 0.03);
      }
    }
  });
  it('grows a pine one branch at a time, side after side, without a sharp bend', () => {
    const deg = 180 / Math.PI, sub = (a, b) => a.map((x, i) => x - b[i]);
    const angle = (a, b) => Math.acos(Math.min(1, a.reduce((s, x, i) => s + x * b[i], 0) / Math.hypot(...a) / Math.hypot(...b))) * deg;
    for (let seed = 0; seed < 12; seed++) {
      const wood = pineWood({ R: 0.45, lean: 0, foot: (x, z) => 0.79 - 0.3 * (x * x + z * z), inside: (p) => p, seed, rnd: seeded(9001 + seed * 37) });
      for (const b of wood) {
        const p = boughPoints(b.wood, 4).map((q) => q.p);
        for (let i = 2; i < p.length; i++) expect(angle(sub(p[i], p[i - 1]), sub(p[i - 1], p[i - 2]))).toBeLessThan(30);
        if (b.from) expect(angle(b.wood.along(0), b.from.wood.along(b.t))).toBeLessThan(80);
      }
      for (const stem of wood.filter((b) => b.order === 0)) {
        const limbs = wood.filter((b) => b.order === 1 && b.from === stem).sort((a, b) => a.t - b.t);
        for (let i = 1; i < limbs.length; i++) {
          expect(limbs[i].t - limbs[i - 1].t).toBeGreaterThan(0.03);         // never two from one place
          const [a, b] = [limbs[i - 1], limbs[i]].map(({ wood: w }) => { const d = sub(w.at(1), w.at(0)); return [d[0], 0, d[2]]; });
          expect(angle(a, b)).toBeGreaterThan(75);                          // and the next one on another side
        }
      }
    }
  });
  it('sketches a distant tree in a few hundred triangles', () => {
    expect(pineGeometry(0, 2).userData.triangles).toBeLessThan(520);
    expect(cypressGeometry(0, 2).userData.triangles).toBeLessThan(320);
  });
  it('draws a far court bush in a few hundred triangles at most', () => {
    expect(bushGeometry(0, false, true).userData.triangles).toBeLessThan(220);
    expect(bushGeometry(2, true, true).userData.triangles).toBeLessThan(220);
  });
  it('writes depth, so plants and houses hide one another', () => {
    const m = createLeafMaterial();
    expect(m.depthWrite && m.depthTest).toBe(true);
  });
});
