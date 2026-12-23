import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { buildHouse, seeded, OVERHANG, PARTY_OVER, slopeBase, dedupeCorners } from '../house-kit.js';
import { MAT } from '../wash-material.js';
import { splitConvex, roofFaces, wallProfile, dedupeRing, SAME_CORNER } from '../roof-plan.js';

// Roofs fit their lots: nothing of a roof stands further out than its overhang, and nothing of it lies over
// a neighbour's lot further than PARTY_OVER (the reach over a party wall). Checked on every lot of the Rome plan, in both levels of detail.

const plan = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../../../../public/map-cities/rome/plan.json'), 'utf8'));
const [lng0, lat0] = plan.origin;
const kx = 111320 * Math.cos((lat0 * Math.PI) / 180), ky = 110574;
const local = ([lng, lat]) => [(lng - lng0) * kx, -(lat - lat0) * ky];
const lots = plan.lots.map((l) => ({ ...l, polygon: l.polygon.map(local), front: l.front ? local(l.front) : undefined }));

const inside = (ring, x, z) => {
  let c = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i], b = ring[j];
    if ((a[1] > z) !== (b[1] > z) && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) c = !c;
  }
  return c;
};
const edgeDist = (ring, x, z) => {
  let d = Infinity;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length];
    const dx = b[0] - a[0], dz = b[1] - a[1];
    const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)));
    d = Math.min(d, Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t));
  }
  return d;
};
const box = (ring) => ring.reduce((b, p) => [Math.min(b[0], p[0]), Math.min(b[1], p[1]), Math.max(b[2], p[0]), Math.max(b[3], p[1])], [Infinity, Infinity, -Infinity, -Infinity]);
const boxes = lots.map((l) => box(l.polygon));

/** Points of the roof of a built house, in plan: the corners of every roof triangle, the middles of its sides and its middle. */
const roofPoints = (h) => {
  const out = [];
  for (let t = 0; t < h.triangles; t++) {
    if (h.mats[t * 3] !== MAT.roof) continue;
    const p = [0, 1, 2].map((k) => [h.positions[(t * 3 + k) * 3], h.positions[(t * 3 + k) * 3 + 2]]);
    out.push(...p, ...[0, 1, 2].map((k) => [(p[k][0] + p[(k + 1) % 3][0]) / 2, (p[k][1] + p[(k + 1) % 3][1]) / 2]),
      [(p[0][0] + p[1][0] + p[2][0]) / 3, (p[0][1] + p[1][1] + p[2][1]) / 3]);
  }
  return out;
};

describe('roofs fit their lots', () => {
  it.each([0, 1])('no roof of the Rome plan overhangs a neighbour or stands out past its overhang (detail %i)', (detail) => {
    const tooFar = [], overNeighbour = [];
    let roofs = 0;
    lots.forEach((lot, i) => {
      const h = buildHouse(lot, 0, undefined, seeded(lot.seed ?? 1), { detail, eaves: false });
      const pts = roofPoints(h);
      if (pts.length) roofs++;
      const b = boxes[i];
      const near = [];
      lots.forEach((o, j) => { if (j !== i && boxes[j][0] < b[2] + 2 && boxes[j][2] > b[0] - 2 && boxes[j][1] < b[3] + 2 && boxes[j][3] > b[1] - 2) near.push(o); });
      let far = 0, over = 0;
      for (const [x, z] of pts) {
        if (!inside(lot.polygon, x, z)) far = Math.max(far, edgeDist(lot.polygon, x, z));
        for (const o of near) if (inside(o.polygon, x, z)) over = Math.max(over, edgeDist(o.polygon, x, z));
      }
      if (far > OVERHANG * 1.7) tooFar.push(`${lot.id} ${far.toFixed(2)}`);        // a sharp corner's mitre reaches a little past the overhang
      // along a party wall a roof reaches PARTY_OVER, over the narrow gap between two houses (and so over a neighbour that
      // stands right against it), a little more at the mitre of a corner: no further
      if (over > PARTY_OVER * 1.5 + 0.03) overNeighbour.push(`${lot.id} ${over.toFixed(2)}`);
    });
    expect(roofs).toBe(lots.length);
    expect(tooFar).toEqual([]);
    expect(overNeighbour).toEqual([]);
  });
});

describe('roof-plan', () => {
  it('cuts an L into convex parts that keep their edges', () => {
    const L = [[0, 0], [10, 0], [10, 4], [4, 4], [4, 10], [0, 10]];
    const parts = splitConvex(L);
    expect(parts.length).toBe(2);
    const area = (r) => Math.abs(r.reduce((s, p, i) => s + p[0] * r[(i + 1) % r.length][1] - r[(i + 1) % r.length][0] * p[1], 0)) / 2;
    expect(parts.reduce((s, p) => s + area(p.pts), 0)).toBeCloseTo(64, 5);
    expect(parts.flatMap((p) => p.src).filter((k) => k < 0).length).toBe(2);       // the cut, once on each side
    expect(splitConvex([[0, 0], [5, 0], [5, 5], [0, 5]]).length).toBe(1);
    expect(splitConvex([[0, 0], [0, 5], [5, 5], [5, 0]])[0].src).toEqual([2, 1, 0, 3]);   // clockwise in: the edges are still the lot's
  });

  it('a hip over a rectangle: four slopes that tile it, the ridge half the short side up', () => {
    const pts = [[0, 0], [10, 0], [10, 6], [0, 6]];
    const plan = roofFaces(pts, pts.map(() => ({ eave: true, over: 0 })));
    expect(plan.faces.length).toBe(4);
    expect(plan.maxD).toBeCloseTo(3, 6);
    const area = (r) => Math.abs(r.reduce((s, p, i) => s + p.x * r[(i + 1) % r.length].z - r[(i + 1) % r.length].x * p.z, 0)) / 2;
    expect(plan.faces.reduce((s, f) => s + area(f.ring), 0)).toBeCloseTo(60, 6);
  });

  it('a gable: two slopes, and the end walls rise to the ridge', () => {
    const pts = [[0, 0], [10, 0], [10, 6], [0, 6]];
    const edges = [{ eave: true, over: 0.45 }, { eave: false, over: 0.2 }, { eave: true, over: 0.45 }, { eave: false, over: 0.2 }];
    const plan = roofFaces(pts, edges);
    expect(plan.faces.length).toBe(2);
    expect(Math.min(...plan.faces[0].ring.map((p) => p.d))).toBeCloseTo(-0.45, 6);
    const prof = wallProfile(pts, 1, plan);
    expect(prof.map((p) => +p.d.toFixed(3))).toEqual([0, 3, 0]);
    expect(wallProfile(pts, 0, plan).every((p) => p.d === 0)).toBe(true);
  });

  it('two eaves on one line share one slope', () => {
    const pts = [[0, 0], [5, 0], [10, 0], [10, 6], [0, 6]];
    const plan = roofFaces(pts, pts.map((_, i) => ({ eave: i !== 2 && i !== 4, over: 0 })));
    expect(plan.faces.length).toBe(2);
    expect(plan.faces[0].group).toEqual([0, 1]);
  });
});

// Rome 12-23, found while looking for "one roof left of the start street has an untiled strip" (historic-cities review,
// round 4; that roof is B1232's, below). A lot corner that is all but straight (B186: two street edges 8 cm out of line) gave two slopes, one of which kept its eave only as a corner
// standing twice in its ring; the tile rows were laid from that edge without length, so they ran askew or not at all.
describe('tile rows on every slope', () => {
  // degrees between a roof triangle's tile rows (ruv u) and the level line of its slope
  const turned = (h) => {
    const out = [];
    for (let v = 0; v < h.mats.length; v += 3) {
      if (h.mats[v] !== MAT.roof) continue;
      const P = (k) => [0, 1, 2].map((j) => h.positions[(v + k) * 3 + j] - h.positions[v * 3 + j]);
      const U = (k) => [0, 1].map((j) => h.ruvs[(v + k) * 2 + j] - h.ruvs[v * 2 + j]);
      const [b, c, ub, uc] = [P(1), P(2), U(1), U(2)];
      const n = [b[1] * c[2] - b[2] * c[1], b[2] * c[0] - b[0] * c[2], b[0] * c[1] - b[1] * c[0]];
      const area = Math.hypot(...n) / 2, det = ub[0] * uc[1] - ub[1] * uc[0], fall = Math.hypot(n[0], n[2]);
      if (area < 0.05 || fall / Math.abs(n[1]) < 0.05) continue;      // a sliver, or a slope too flat to have a fall
      if (Math.abs(det) < 1e-9) { out.push(90); continue; }            // no direction at all
      const s = uc[1] / det, t = -ub[1] / det;                           // the world direction of +u
      const du = [0, 1, 2].map((j) => s * b[j] + t * c[j]);
      const across = Math.abs(du[0] * n[0] + du[2] * n[2]) / (Math.hypot(du[0], du[2]) * fall || 1);
      out.push((Math.asin(Math.min(1, across)) * 180) / Math.PI);
    }
    return out;
  };
  const build = (lot, detail) => buildHouse(lot, 0, plan.wall_shade?.[lot.id], seeded(lot.seed ?? 1), { detail });

  it('roofFaces leaves no corner twice in a slope, and dedupeRing keeps the label of the edge that has a length', () => {
    const ring = [{ x: 0, z: 0, label: 'P0' }, { x: 0, z: 0, label: 'F4' }, { x: 4, z: 1, label: 'F1' }, { x: 8, z: 0, label: 'P4' }];
    expect(dedupeRing(ring).map((p) => p.label)).toEqual(['F4', 'F1', 'P4']);
    expect(dedupeRing([{ x: 0, z: 0 }, { x: 0, z: 0 }, { x: 1, z: 0 }])).toHaveLength(3);   // nothing left to roof: as it was
    for (const lot of lots.filter((l) => ['B186', 'B216', 'B777'].includes(l.id))) {
      for (const part of splitConvex(lot.polygon)) {
        const plan2 = roofFaces(part.pts, part.pts.map(() => ({ eave: true, over: 0.4 })));
        for (const f of plan2.faces) f.ring.forEach((p, i) => {
          const q = f.ring[(i + 1) % f.ring.length];
          expect(Math.hypot(q.x - p.x, q.z - p.z)).toBeGreaterThanOrEqual(SAME_CORNER);
        });
      }
    }
  });

  it('a slope with no piece of its eave left takes its eave edge, never an edge without length', () => {
    const pts = [[0, 0], [0, 0], [10, 0], [10, 6], [0, 6]];
    const mine = (lab) => lab === 'P0';
    const up = (p) => [p.x, 3, p.z];
    // its own eave only as a corner standing twice: the part's edges of its group, the longest
    const f = { edge: 0, group: [0, 1], ring: [{ x: 0, z: 0, d: 0, label: 'P0' }, { x: 0, z: 0, d: 0, label: 'F4' }, { x: 5, z: 2, d: 2, label: 'F2' }, { x: 10, z: 0, d: 0, label: 'P4' }] };
    expect(slopeBase(f, pts, mine, up, 3)).toEqual([[0, 3, 0], [10, 3, 0]]);
    // nothing of the group has a length either: the slope's longest edge at its lowest
    const g = { ...f, group: [0] };
    expect(slopeBase(g, [[0, 0], [0, 0], [10, 6]], mine, up, 3)).toEqual([[10, 3, 0], [0, 3, 0]]);
    // a corner standing twice in the lot is one corner, and a pin on it moves to the corner that stays
    const d = dedupeCorners([[0, 0], [5, 0], [5, 0], [5, 5], [0, 5]], ['a', 'zero', 'b', 'c', 'd']);
    expect(d.ring).toEqual([[0, 0], [5, 0], [5, 5], [0, 5]]);
    expect(d.inf).toEqual(['a', 'b', 'c', 'd']);
    expect([0, 1, 2, 3, 4].map(d.at)).toEqual([0, 1, 1, 2, 3]);
    expect(dedupeCorners([[0, 0], [5, 0], [5, 5]], [1, 2, 3]).at).toBeNull();
  });

  it('the Rome lots whose slopes kept their eave only as a doubled corner lay their tiles along the eave', () => {
    // found by a scan of every lot (B614 only in the near ring); before the fix their worst slopes were turned 8 to 46 degrees
    for (const id of ['B186', 'B190', 'B216', 'B418', 'B499', 'B614', 'B777', 'B1192', 'B1410']) {
      const lot = lots.find((l) => l.id === id);
      for (const detail of [0, 1]) expect(Math.max(0, ...turned(build(lot, detail))), `${id} detail ${detail}`).toBeLessThan(5);
    }
  });

  it('no slope of the Rome plan has its tile rows turned off its level line', () => {
    let worst = 0, slopes = 0;
    for (const lot of lots) for (const detail of [0, 1]) {
      const t = turned(build(lot, detail));
      slopes += t.length;
      worst = Math.max(worst, ...t);
    }
    expect(slopes).toBeGreaterThan(40000);
    // a slope whose eave ends stand out by different overhangs is laid a few degrees off; 16 to 46 was the doubled corner
    expect(worst).toBeLessThan(12);
  });
});

// Rome 12-23: the roof by the start street with the untiled strip is B1232's, a lot with a reflex corner. Cut along the edge
// that arrives at that corner, the edge's slope ran on along the cut at the height of its eave, under the other part's slope:
// a trough 11 m long and a strip of untiled step. Cut along the corner's bisector the two parts' slopes meet in a valley.
describe('a lot with a reflex corner', () => {
  const b1232 = lots.find((l) => l.id === 'B1232');
  // the height (in run, before the pitch) of each part's slopes along the cut between two parts, and the most they differ
  const mismatch = (ring, opts) => {
    const parts = splitConvex(ring, opts).map((part) => {
      const plan2 = roofFaces(part.pts, part.src.map((k) => ({ eave: k >= 0, over: 0 })));
      return { part, h: (x, z) => Math.max(0, Math.min(...plan2.eaves.map((j) => plan2.dist(j, x, z)))) };
    });
    let worst = 0;
    for (const { part, h } of parts) part.pts.forEach((a, i) => {
      if (part.src[i] >= 0) return;
      const b = part.pts[(i + 1) % part.pts.length];
      const other = parts.find((o) => o.part !== part && o.part.src.some((k, j) => k < 0 && [o.part.pts[j], o.part.pts[(j + 1) % o.part.pts.length]].every((q) => Math.min(Math.hypot(q[0] - a[0], q[1] - a[1]), Math.hypot(q[0] - b[0], q[1] - b[1])) < 1e-6)));
      if (!other) return;
      for (let t = 0.1; t < 1; t += 0.2) {
        const x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t;
        worst = Math.max(worst, Math.abs(h(x, z) - other.h(x, z)));
      }
    });
    return { parts: parts.length, worst };
  };

  it('is cut along the bisector of that corner: the two slopes meet along the cut at one height', () => {
    const before = mismatch(b1232.polygon, {}), after = mismatch(b1232.polygon, { valley: true });
    expect(before.parts).toBe(2);
    expect(before.worst).toBeGreaterThan(1.5);       // the trough under the other part's slope
    expect(after.parts).toBe(2);
    expect(after.worst).toBeLessThan(0.05);
    // an L: the valley runs from the inner corner to the outer one
    const L = [[0, 0], [10, 0], [10, 4], [4, 4], [4, 10], [0, 10]];
    const parts = splitConvex(L, { valley: true });
    expect(parts.length).toBe(2);
    expect(parts.flatMap((p) => p.pts).filter((q) => q[0] === 0 && q[1] === 0).length).toBe(2);
    expect(mismatch(L, { valley: true }).worst).toBeLessThan(1e-6);
  });

  it('B1232 has no step between its two slopes', () => {
    const h = buildHouse(b1232, 0, plan.wall_shade?.[b1232.id], seeded(b1232.seed), { detail: 1 });
    // the walls that rise above the eaves (MAT.plaster over the roof line). A lean roof has none but the walls under the
    // cut between its two parts. Where the parts meet at one height those come in back-to-back pairs that reach the
    // roof on both sides and stay hidden under it; a step is a wall on one side that reaches higher than the other.
    const eaveY = b1232.floors * 3.2;
    const tops = { a: [], b: [] };
    for (let v = 0; v < h.mats.length; v += 3) {
      if (h.mats[v] !== MAT.plaster) continue;
      const pts = [0, 1, 2].map((k) => [0, 1, 2].map((j) => h.positions[(v + k) * 3 + j]));
      if (Math.min(...pts.map((p) => p[1])) < eaveY - 0.1) continue;
      const [b, c] = [1, 2].map((k) => pts[k].map((x, j) => x - pts[0][j]));
      const side = b[1] * c[2] - b[2] * c[1] > 0 ? 'a' : 'b';      // which way the wall faces
      tops[side].push(...pts.filter((p) => p[1] > eaveY));
    }
    // the old cut: a wall 0.8 m high on one side only
    expect(tops.a.length + tops.b.length).toBeGreaterThan(0);
    for (const [mine, theirs] of [[tops.a, tops.b], [tops.b, tops.a]]) {
      for (const p of mine) {
        const near = theirs.filter((q) => Math.hypot(q[0] - p[0], q[2] - p[2]) < 0.05);
        expect(near.length).toBeGreaterThan(0);
        expect(Math.min(...near.map((q) => Math.abs(q[1] - p[1])))).toBeLessThan(0.02);
      }
    }
  });
});
