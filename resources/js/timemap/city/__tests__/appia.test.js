// The Via Appia in AD 210 (2026-12-23): the road, its tombs and its trees come from plan.json (scripts/city/appia.py);
// tombs are built in the street scene and no tomb stands in a house, a landmark or another tomb.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildTombs, TOMB_SHOW_M } from '../tombs.js';
import { cityIndex, tombFootprint, normRing, mapLocal } from '../no-overlap.js';
import { createCityUniforms } from '../wash-material.js';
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
    g.updateMatrixWorld(true);
    expect(g.children.filter((c) => c.visible).length).toBe(0);
    // from the town only the chunks round the Baths of Caracalla are built ahead (Bart 12-23: zooming in 13 % slower, when the
    // whole road was built on the way in); the others are built as the eye comes down the road
    expect(g.userData.built()).toBeLessThanOrEqual(3);
    expect(TOMB_SHOW_M).toBeLessThan(1000);
    g.userData.buildAll();
    let tris = 0; g.traverse((o) => { if (o.isMesh) tris += (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3; });
    expect(tris).toBeGreaterThan(1000);
    expect(g.children.length).toBeGreaterThan(5);
  });

  it('builds a chunk as the eye comes within reach of it, one a frame, and shows it within TOMB_SHOW_M', () => {
    const u = createCityUniforms();
    const g = buildTombs(plan.tombs, plan.origin, () => 20, 20, u);
    const metella = mapLocal(plan.origin).to(plan.tombs.find((t) => t.name === 'Tomb of Caecilia Metella').center);
    u.uEye.value.set(metella[0], 30, metella[1]);
    const before = g.userData.built();
    g.updateMatrixWorld(true);
    expect(g.userData.built()).toBe(before + 1);
    for (let f = 0; f < 40; f++) g.updateMatrixWorld(true);
    const shown = g.children.filter((c) => c.visible);
    expect(shown.length).toBeGreaterThan(0);
    expect(shown.every((c) => c.userData.built)).toBe(true);
    expect(g.userData.triangles()).toBeGreaterThan(0);
  });

  it('casts shadows for its tombs and trees', () => {
    expect(appiaShadows(plan).features.length).toBeGreaterThan(300);
  });
});
