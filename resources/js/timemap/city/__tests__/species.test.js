// The trees of the other cities (2026-12-22): date palms for Babylon, Baghdad, Cairo and Alexandria; planes, limes, oaks,
// poplars, olives and orange trees; sycamore figs and tamarisks. Drawn as the pine is, grown by the same rule, chosen per
// tree by the plan's `species`; Rome, which names only pines and cypresses, draws exactly as before.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { roundTreeGeometry, ROUND_TREES, poplarGeometry, tamariskGeometry, palmGeometry, palmFronds, crownWood, boughPoints, crownField } from '../foliage.js';
import { plantList, makePlant, treeSpecies, extraSpecies, BROADLEAF, TREE_SPECIES, PLANT_SEEDS } from '../plants.js';
import { LEAF, LEAF_STYLE, SPECIES } from '../leaf-material.js';
import { LEAF_RAMPS } from '../palette.js';
import { seeded } from '../house-kit.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const cards = (g, kind) => {
  const c = g.attributes.aCard, p = g.attributes.position, out = [];
  for (let i = 0; i < c.count; i++) if (c.getW(i) === kind) out.push([p.getX(i), p.getY(i), p.getZ(i), c.getZ(i)]);
  return out;
};
const h = (arr) => Array.prototype.reduce.call(arr, (s, v, i) => (s + v * ((i % 97) + 1)) % 1e9, 0).toFixed(3);
const deg = 180 / Math.PI, sub = (a, b) => a.map((x, i) => x - b[i]);
const angle = (a, b) => Math.acos(Math.min(1, a.reduce((s, x, i) => s + x * b[i], 0) / Math.hypot(...a) / Math.hypot(...b))) * deg;
const NEW = TREE_SPECIES.filter((s) => s !== 'pine' && s !== 'cypress');
const BUDGET = [5500, 2400, 560, 260];      // a pine's: close by, mid, the far sketch, the furthest

describe('the trees of the other cities', () => {
  it('has a colour row and a style for every row the plants use', () => {
    expect(LEAF_STYLE.length).toBe(LEAF_RAMPS.length);
    expect(Math.max(...Object.values(SPECIES))).toBe(LEAF_RAMPS.length - 1);
    expect(LEAF_STYLE.slice(0, 4)).toEqual([0, 1, 2, 3]);     // Rome's rows are drawn as they were
  });

  it('builds every species at every level, inked, about a metre tall, inside a pine\'s budget', () => {
    for (const sp of NEW) for (const level of [0, 1, 2, 3]) for (let seed = 0; seed < PLANT_SEEDS[sp][level]; seed++) {
      const g = makePlant(sp, [seed, level]), wash = cards(g, LEAF.wash);
      expect(cards(g, LEAF.ink).length, `${sp} ${level}`).toBe(wash.length);
      expect(wash.length).toBeGreaterThan(sp === 'palm' ? 8 : 25);
      expect(g.userData.triangles, `${sp} ${seed} ${level}`).toBeLessThan(BUDGET[level]);
      for (const v of g.attributes.position.array) expect(Number.isFinite(v)).toBe(true);
      const P = g.attributes.position;
      let top = 0;
      for (let i = 0; i < P.count; i++) top = Math.max(top, P.getY(i));
      expect(top, sp).toBeGreaterThan(0.83);
      expect(top, sp).toBeLessThan(1.05);
    }
  }, 30000);

  it('draws oranges and dates up close only', () => {
    const fruit = (g, row) => { const t = g.attributes.aTone; let n = 0; for (let i = 0; i < t.count; i++) if (t.getZ(i) === row) n++; return n; };
    expect(fruit(roundTreeGeometry('orange', 0, 0), SPECIES.orangeFruit)).toBeGreaterThan(100);
    expect(fruit(roundTreeGeometry('orange', 0, 2), SPECIES.orangeFruit)).toBe(0);
    expect(fruit(palmGeometry(0, 0), SPECIES.date)).toBeGreaterThan(100);
    expect(fruit(palmGeometry(0, 1), SPECIES.date)).toBe(0);
  });

  it('keeps a palm\'s fronds round its crown: none too far out, none above the tree or down to the ground', () => {
    for (let seed = 0; seed < 6; seed++) for (const level of [0, 1, 2, 3]) {
      const { top, fronds } = palmFronds(seed, level);
      for (const { wood } of fronds) {
        for (const { p, r } of boughPoints(wood, 8)) {
          expect(Math.hypot(p[0] - top[0], p[2] - top[2])).toBeLessThan(0.45);
          expect(p[1]).toBeGreaterThan(0.45);
          expect(p[1]).toBeLessThan(1.04);
          expect(r).toBeLessThan(level > 2 ? 0.08 : 0.04);   // (the furthest has fewer fronds, broader ones)
        }
        const q = boughPoints(wood, [9, 6, 3, 2][level]).map((x) => x.p);
        for (let i = 2; i < q.length; i++) expect(angle(sub(q[i], q[i - 1]), sub(q[i - 1], q[i - 2]))).toBeLessThan(level > 2 ? 40 : 30);
      }
      // and one at a time round the heart, never two the same way
      const az = fronds.map(({ wood }) => { const d = sub(wood.at(1), wood.at(0)); return Math.atan2(d[2], d[0]); });
      for (let i = 1; i < az.length; i++) expect(Math.abs(Math.sin((az[i] - az[i - 1]) / 2))).toBeGreaterThan(0.5);
    }
  });

  it('grows their wood by Bart\'s rule: one limb at a time, side after side, no bend sharper than 30 degrees', () => {
    const field = crownField([{ c: [0, 0.62, 0], r: [0.4, 0.3, 0.4] }], 0.016);
    const inside = (p) => { let q = [...p]; for (let i = 0; i < 16 && field(q) > -0.012; i++) q = q.map((x, k) => x + ([0, 0.62, 0][k] - x) * 0.08); return q; };
    for (const [kind, o] of Object.entries(ROUND_TREES)) for (let seed = 0; seed < 8; seed++) {
      const rnd = seeded(7001 + seed * 41 + o.row * 13);
      const stems = Array.from({ length: o.stems }, (_, i) => { const az = i * 2.1, out = o.stems > 1 ? o.R * 0.34 : 0; return { base: [0, -0.03, 0], top: [Math.cos(az) * out, o.cy - o.H * 0.25, Math.sin(az) * out], r0: o.trunk, r1: o.trunk * 0.32, az }; });
      const wood = crownWood({ stems, limbs: o.limbs, from: 0.5, to: 0.9, inside, rnd, sway: o.sway ?? 0.015,
        end: (a, hh, s) => [s.top[0] * 0.5 + Math.cos(a) * o.R * (0.6 - 0.25 * hh), o.cy - o.H * 0.1 + o.H * 0.45 * hh, s.top[2] * 0.5 + Math.sin(a) * o.R * (0.6 - 0.25 * hh)] });
      for (const b of wood) {
        const p = boughPoints(b.wood, 4).map((q) => q.p);
        for (let i = 2; i < p.length; i++) expect(angle(sub(p[i], p[i - 1]), sub(p[i - 1], p[i - 2])), `${kind} ${seed} order ${b.order}`).toBeLessThan(30);
        if (b.from) expect(angle(b.wood.along(0), b.from.wood.along(b.t))).toBeLessThan(80);
      }
      for (const stem of wood.filter((b) => b.order === 0)) {
        const limbs = wood.filter((b) => b.order === 1 && b.from === stem).sort((a, b) => a.t - b.t);
        for (let i = 1; i < limbs.length; i++) {
          expect(limbs[i].t - limbs[i - 1].t).toBeGreaterThan(0.03);
          const [a, b] = [limbs[i - 1], limbs[i]].map(({ wood: w }) => { const d = sub(w.at(1), w.at(0)); return [d[0], 0, d[2]]; });
          expect(angle(a, b)).toBeGreaterThan(75);
        }
        for (const limb of limbs) {
          const boughs = wood.filter((b) => b.from === limb).sort((a, b) => a.t - b.t);
          for (let i = 1; i < boughs.length; i++) expect(boughs[i].t - boughs[i - 1].t).toBeGreaterThan(0.03);
        }
      }
    }
  });

  it('draws a tree by its species, a pine without one, the broadleaf for a name it does not know', () => {
    expect(treeSpecies(undefined)).toBe('pine');
    expect(treeSpecies('')).toBe('pine');
    expect(treeSpecies('cypress')).toBe('cypress');
    expect(treeSpecies('Date palm')).toBe('palm');
    expect(treeSpecies('sycamore-fig')).toBe('fig');
    expect(treeSpecies('baobab')).toBe(BROADLEAF);
    expect(treeSpecies('broadleaf')).toBe(BROADLEAF);
    expect(extraSpecies([{ species: 'pine' }, { species: 'cypress' }, {}])).toEqual([]);
    expect(extraSpecies([{ species: 'palm' }, { species: 'baobab' }, { species: 'pine' }])).toEqual(['palm', 'plane']);
    expect(plantList().length).toBe(plantList([]).length);
    expect(plantList(['palm']).filter(([k]) => k.startsWith('palm-')).length).toBe(6);
  });

});
