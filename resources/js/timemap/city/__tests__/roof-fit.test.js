import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { buildHouse, seeded, OVERHANG, PARTY_OVER } from '../house-kit.js';
import { MAT } from '../wash-material.js';
import { splitConvex, roofFaces, wallProfile } from '../roof-plan.js';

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
