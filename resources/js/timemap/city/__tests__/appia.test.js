// The Via Appia in AD 210 (2026-12-23): the road, its tombs and its trees come from plan.json (scripts/city/appia.py);
// tombs are built in the street scene and no tomb stands in a house, a landmark or another tomb.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildTombs, TOMB_SHOW_M } from '../tombs.js';
import { cityIndex, tombFootprint, normRing } from '../no-overlap.js';
import { appiaShadows } from '../appia-ground.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const plan = JSON.parse(fs.readFileSync(path.join(here, '../../../../../public/map-cities/rome/plan.json'), 'utf8'));

describe('the Via Appia', () => {
  it('carries the road, the tombs and a view by Caecilia Metella', () => {
    expect(plan.appia.line.length).toBeGreaterThan(15);
    expect(plan.appia.trees_from).toBeLessThan(plan.trees.length);
    const names = plan.tombs.map((t) => t.name).filter(Boolean);
    for (const n of ['Tomb of Caecilia Metella', 'Tomb of the Scipios']) expect(names.some((x) => x.includes(n.split(' of ')[1]))).toBe(true);
    expect(plan.tombs.length).toBeGreaterThan(300);
    expect(plan.views.appia).toBeTruthy();
  });

  it('keeps every tomb clear of the others', () => {
    const index = cityIndex(plan), local = index.local;   // the frame the plan was checked in (scripts/city/appia.py)
    let clashes = 0;
    for (const t of plan.tombs) {
      const ring = tombFootprint(t, local);
      expect(ring.length).toBeGreaterThan(3);
      const hits = index.hits(normRing(ring), 0.5, (it) => it.id !== (t.name || t.id));
      clashes += hits.length;
    }
    expect(clashes).toBe(0);
  });

  it('builds the tombs in chunks and shows none from the Colosseum', () => {
    const g = buildTombs(plan.tombs, plan.origin, () => 20, 20);
    let tris = 0; g.traverse((o) => { if (o.isMesh) tris += (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3; });
    expect(tris).toBeGreaterThan(1000);
    expect(g.children.length).toBeGreaterThan(5);
    g.updateMatrixWorld(true);
    expect(g.children.filter((c) => c.visible).length).toBe(0);
    expect(TOMB_SHOW_M).toBeLessThan(1000);
  });

  it('casts shadows for its tombs and trees', () => {
    expect(appiaShadows(plan).features.length).toBeGreaterThan(300);
  });
});
