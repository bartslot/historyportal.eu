// Bart 12-22: "can we create rules in our script that we can't have buildings inside of each other?" The rule
// (no-overlap.js, scripts/city/no_overlap.py) over every source of buildings, checked on the real Rome plan: the plan's
// lots, courts and back houses, its halls and landmarks, the Colosseum, the town beyond the plan as the map sows it,
// the balconies and awnings on the walls, the trees, and the market laid on the square (claude/project-thread-s7yyzq).
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  TOL, PARTY_OVER, OVERHANG, AREA_EPS, intersectionArea, overlapArea, contains, normRing, FootprintIndex, cityIndex,
  amphitheatreFootprint, planLocal, lotSource, wallClearance, hangCheck, findOverlaps, assertNoOverlap, pointIn,
} from '../no-overlap.js';
import { buildFarRoofs } from '../far-roofs.js';
import { planField } from '../plan-field.js';
import { buildStreetScene, waterKeepOut } from '../street-scene.js';
import { buildHouse, seeded, FLOOR_H } from '../house-kit.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const read = (p) => JSON.parse(fs.readFileSync(path.join(here, p), 'utf8'));
const plan = read('../../../../../public/map-cities/rome/plan.json');
const catalogue = read('../../landmarks.json');
const market = read('./fixtures/market-layout.json');
const monuments = catalogue.landmarks.filter((l) => l.city_look?.kind === 'amphitheatre').map((lm) => ({ id: lm.id, ring: amphitheatreFootprint(lm) }));
const local = planLocal(plan.origin);
const lots = plan.lots.map((l) => ({ ...l, polygon: l.polygon.map(local), front: l.front ? local(l.front) : undefined }));
const sq = (x, z, w, d = w) => [[x, z], [x + w, z], [x + w, z + d], [x, z + d]];

/** The town beyond the plan as the map sows it round Rome (flat ground; the roads out of town kept free). */
const farOf = (index) => {
  const centres = lots.map((l) => [l.polygon.reduce((s, p) => s + p[0], 0) / l.polygon.length, l.polygon.reduce((s, p) => s + p[1], 0) / l.polygon.length]);
  const keepOut = waterKeepOut({ features: [{ properties: { kind: 'river' }, geometry: plan.roads }] }, local, [-3000, -3000, 3000, 3000], 3);
  return buildFarRoofs(centres, () => 0, { keepOut, field: planField(plan), index });
};

/** Every overlapping pair among the entries of an index, by source pair (a hall in its landmark's precinct, and a
 *  landmark drawn on a monument, are drawn so: landmark pairs are left out). */
const overlapsIn = (index) => {
  const out = [];
  index.items.forEach((a, i) => {
    for (const b of index.near(a.box)) {
      const j = index.items.indexOf(b);
      if (j <= i || (a.source === 'landmark' && (b.source === 'landmark' || b.source === 'hall')) || (b.source === 'landmark' && a.source === 'hall')) continue;
      const area = overlapArea(a.ring, b.ring, TOL);
      if (area > AREA_EPS) out.push(`${a.source} ${a.id} / ${b.source} ${b.id}: ${area.toFixed(2)} m2`);
    }
  });
  return out;
};

describe('the rule (no-overlap.js)', () => {
  it('measures what two footprints have in common, for any outline', () => {
    expect(intersectionArea(sq(0, 0, 10), sq(5, 5, 10))).toBeCloseTo(25, 6);
    const ell = normRing([[0, 0], [10, 0], [10, 4], [4, 4], [4, 10], [0, 10]]);        // an L (not convex)
    expect(intersectionArea(ell, sq(2, 2, 6))).toBeCloseTo(2 * 6 + 2 * 4, 6);
    expect(intersectionArea(sq(0, 0, 4), sq(10, 10, 4))).toBe(0);
    expect(contains(sq(0, 0, 10), sq(2, 2, 3))).toBe(true);
    expect(contains(sq(0, 0, 10), sq(8, 8, 3))).toBe(false);
  });

  it('a shared party wall, or a reach of under 5 cm, is no overlap; more is', () => {
    expect(overlapArea(sq(0, 0, 10), sq(10, 0, 10))).toBe(0);                // wall to wall
    expect(overlapArea(sq(0, 0, 10), sq(10 - 0.04, 0, 10))).toBe(0);        // 4 cm: rounding on a party wall
    expect(overlapArea(sq(0, 0, 10), sq(10 - 0.3, 0, 10))).toBeGreaterThan(1);
    expect(overlapArea(sq(0, 0, 10), sq(3, 3, 2))).toBeCloseTo(4, 6);        // inside: the worst overlap
  });

  it('gives way by PRIORITY: a later, lower source is shrunk to a variant that fits, or not built', () => {
    const ix = new FootprintIndex();
    ix.add('hall', 'H', sq(0, 0, 20));
    ix.add('lot', 'L', sq(20, 0, 10));
    expect(ix.place('far', 'f1', [sq(25, 0, 10), sq(30, 0, 6)])?.id).toBe('f1');       // the smaller one, clear of the lot
    expect(ix.items.at(-1).ring).toEqual(normRing(sq(30, 0, 6)));
    expect(ix.place('far', 'f2', [sq(5, 5, 4)])).toBeNull();                             // in the hall: none
    expect(ix.place('tree', 't', [sq(31, 1, 1)])).toBeNull();                            // a tree gives way to a far block
    // a source that ranks higher does not see what ranks after it (that gives way itself)
    expect(ix.place('lot', 'L2', [sq(30, 0, 5)])?.id).toBe('L2');
  });

  it('what hangs on a wall stays out of the building in front of it, unless it hangs above it', () => {
    const ix = new FootprintIndex();
    const me = { id: 'A', polygon: sq(0, 0, 10), shared: [] };
    ix.add('lot', 'A', me.polygon);
    ix.add('back', 'Y', sq(2, 10.5, 6, 4));                     // a back house 0.5 m off the wall at z = 10
    const tops = { Y: 6 };
    const clear = wallClearance(me, ix, (it) => tops[it.id] ?? Infinity);
    expect(Object.keys(clear)).toHaveLength(1);
    const hang = hangCheck(me, ix, (it) => tops[it.id] ?? Infinity);
    expect(hang(sq(3, 10, 2, 1.3), 4)).toBe(false);              // a balcony at 4 m reaches into it
    expect(hang(sq(3, 10, 2, 1.3), 7)).toBe(true);               // one over its roof does not
    expect(hang(sq(8.5, 10, 1, 0.8), 1)).toBe(true);             // past its end
  });
});

describe('Rome: no building inside another (Bart 12-22)', () => {
  const index = cityIndex(plan, { monuments });
  const far = farOf(cityIndex(plan, { monuments }));

  it('the plan\'s lots, courts, back houses, halls, landmarks and the Colosseum: no footprint overlaps another', () => {
    expect(lots.length).toBeGreaterThan(2500);
    expect(overlapsIn(index)).toEqual([]);
  });

  it('the town beyond the plan as the map sows it: no block in another, in a house, a hall, a landmark or the Colosseum', () => {
    expect(far.length).toBeGreaterThan(5000);
    const all = cityIndex(plan, { monuments, far });
    expect(overlapsIn(all)).toEqual([]);
  });

  it('nothing is built inside the Colosseum or a hall, not even by a hair', () => {
    const big = index.items.filter((it) => it.source === 'hall' || it.monument);
    expect(big.length).toBeGreaterThanOrEqual(8);
    const bad = [];
    for (const b of big) {
      for (const l of lots) if (intersectionArea(b.ring, normRing(l.polygon)) > AREA_EPS) bad.push(`${l.id} in ${b.id}`);
      far.forEach((f, k) => { if (intersectionArea(b.ring, normRing(f.corners)) > AREA_EPS) bad.push(`far${k} in ${b.id}`); });
    }
    expect(bad).toEqual([]);
  });

  it('no tree stands in a building: the plan\'s trees, and the trees the map keeps', () => {
    const solid = (it) => !it.open && !(it.court && it.source !== 'hall');   // a tree may stand in a court's garden
    const inPlan = plan.trees.filter((t) => !t.set).map((t) => local([t.lng, t.lat])).filter(([x, z]) => index.at(x, z, solid).length);
    expect(inPlan).toEqual([]);
    // the trees set by hand stand where they were put: in a court's garden, never in a house
    for (const t of plan.trees.filter((t) => t.set)) {
      const [x, z] = local([t.lng, t.lat]);
      expect(index.at(x, z, (it) => !it.open && !it.court)).toEqual([]);
    }
  });

  it('the map\'s own scene: its trees clear of every building, its far blocks clear of each other', () => {
    const ground = () => 20;
    const g = buildStreetScene(plan, ground, { groundFar: ground, monuments });
    const { trees, far: blocks } = g.userData.grounds();
    expect(blocks.length).toBeGreaterThan(5000);
    const all = cityIndex(plan, { monuments, far: blocks });
    expect(overlapsIn(all).filter((s) => s.startsWith('far') || s.includes('/ far'))).toEqual([]);
    const inside = trees.filter((t) => all.at(t.x, t.z, (it) => !it.open && !it.court).length);
    expect(inside).toEqual([]);
  }, 60000);

  it('no balcony or awning reaches into the building in front of it', () => {
    const tops = new Map(lots.map((l) => [l.id, l.floors * FLOOR_H + 3.5]));
    const topOf = (it) => tops.get(it.id) ?? Infinity;
    let hung = 0;
    const bad = [];
    for (const l of lots) {
      const lot = { ...l };
      const clear = wallClearance(lot, index, topOf);
      if (clear) { lot.clear = clear; lot.hang = hangCheck(lot, index, topOf); }
      for (const p of buildHouse(lot, 0, null, seeded(lot.seed ?? 1), { detail: 0 }).protrusions) {
        hung++;
        for (const h of index.hits(p.ring, TOL, (it) => it.id !== l.id && !it.open)) if (topOf(h.item) > p.y0) bad.push(`${l.id} ${p.kind} in ${h.item.id}`);
      }
    }
    expect(hung).toBeGreaterThan(600);
    expect(bad).toEqual([]);
  });

  it('roofs: out over a neighbour at most PARTY_OVER (its diagonal at a corner), never further', () => {
    const bad = [];
    const depthIn = (ring, x, z) => {
      if (!pointIn(ring, x, z)) return 0;
      let d = Infinity;
      for (let i = 0; i < ring.length; i++) {
        const a = ring[i], b = ring[(i + 1) % ring.length], dx = b[0] - a[0], dz = b[1] - a[1];
        const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)));
        d = Math.min(d, Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz));
      }
      return d;
    };
    for (const l of lots) {
      const h = buildHouse(l, 0, null, seeded(l.seed ?? 1), { detail: 0 });
      const eave = l.floors * FLOOR_H - 0.05, pos = h.positions;
      const own = normRing(l.polygon);
      const pts = [];
      for (let i = 0; i < pos.length; i += 3) if (pos[i + 1] >= eave) pts.push([pos[i], pos[i + 2]]);
      let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
      for (const [x, z] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
      if (!pts.length) continue;
      for (const it of index.near([x0, z0, x1, z1])) {
        if (it.id === l.id || it.open) continue;
        // a roof is drawn over its own lot: only its parts out over the walls count
        const deepest = Math.max(...pts.filter(([x, z]) => !pointIn(own, x, z)).map(([x, z]) => depthIn(it.ring, x, z)), 0);
        // (at a corner between two party walls the two overhangs meet: PARTY_OVER on both sides, its diagonal)
        if (deepest > PARTY_OVER * Math.SQRT2 + TOL) bad.push(`${l.id} roof ${deepest.toFixed(2)} m into ${it.source} ${it.id}`);
      }
    }
    expect(OVERHANG).toBeGreaterThan(PARTY_OVER);
    expect(bad).toEqual([]);
  }, 60000);
});

describe('the Rome market on the square (claude/project-thread-s7yyzq)', () => {
  it('its stalls stand clear of the city\'s buildings (assertNoOverlap, as the market calls it)', () => {
    const index = cityIndex(plan, { monuments });
    const stalls = market.stalls.map((s) => ({ id: s.id, footprint: s.footprint }));
    const found = findOverlaps(stalls, index, { origin: market.origin });
    if (found.length) console.warn('[no-overlap] market stalls in buildings:', found);
    expect(found).toEqual([]);
    expect(assertNoOverlap(stalls, index, { origin: market.origin })).toEqual([]);
    // and it does catch one: a stall moved onto the Colosseum's wall
    const [cx, cz] = local([catalogue.landmarks.find((l) => l.id === 'colosseum').lng, catalogue.landmarks.find((l) => l.id === 'colosseum').lat]);
    const onIt = [{ id: 'astray', footprint: sq(cx - 1, cz - 1, 2) }];
    expect(() => assertNoOverlap(onIt, index)).toThrow(/astray in landmark/);
  });
});
