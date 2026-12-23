import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import catalogue from '../../landmarks.json';
import { buildStreetScene } from '../street-scene.js';
import { buildPartsFar } from '../monument-icon.js';
import { createCityUniforms } from '../wash-material.js';
import { shipCredit } from '../ships.js';
import { STYLES } from '../styles.js';

// Every city of the catalogue that is laid out by scripts/city/cities/*.py: its plan builds, in its own style.
const root = resolve(import.meta.dirname, '../../../../..');
const file = (url) => resolve(root, `public${url}`);
const cities = catalogue.cities.filter((c) => c.id !== 'rome' && c.plan);
const finite = (geometry) => geometry.attributes.position.array.every(Number.isFinite);

describe.each(cities.map((c) => [c.id, c]))('%s', (id, c) => {
  const plan = JSON.parse(readFileSync(file(c.plan), 'utf8'));
  it('has its files, its style and its hero view', () => {
    for (const f of [c.terrain, c.water].filter(Boolean)) expect(existsSync(file(f)), f).toBe(true);
    expect(STYLES[plan.style]).toBeTruthy();
    expect(plan.views.hero.center).toHaveLength(2);
    expect(plan.views.hero.pitch + (plan.views.hero.fov ?? 36.87) / 2).not.toBe(90);   // MapLibre hangs there
  });
  it('builds: houses and monuments, no broken corner', () => {
    const scene = buildStreetScene(plan, () => 5, { uniforms: createCityUniforms() });
    let n = 0, bad = 0;
    scene.traverse((o) => { if (o.geometry?.attributes?.position) { n++; if (!finite(o.geometry)) bad++; } });
    expect(n).toBeGreaterThan(3);
    expect(bad).toBe(0);
    expect(plan.lots.length + plan.landmarks.length).toBeLessThan(4096);   // one row of house heights (street-scene.js)
    scene.userData.dispose?.();
  }, 30_000);   // Venice and Florence are big
  it('has only ships we have and credit', () => {
    const credits = JSON.parse(readFileSync(file('/timemap/assets/ships/credits.json'), 'utf8'));
    for (const s of c.ships ?? []) {
      expect(existsSync(file(`/timemap/assets/ships/${s.model}.glb`)), s.model).toBe(true);
      expect(shipCredit(credits, [s.model])).toMatch(/CC BY/);
    }
  });
  it('has a marker that draws', () => {
    const marks = catalogue.landmarks.filter((l) => l.city === id);
    expect(marks.length).toBeGreaterThan(0);
    for (const m of marks) expect(buildPartsFar(m, createCityUniforms()).children.length).toBeGreaterThan(0);
  });
});

describe('towns on one map', () => {
  it('keep their own look, whichever is built last', () => {
    const shared = createCityUniforms();
    const small = (id) => { const p = JSON.parse(readFileSync(file(cities.find((c) => c.id === id).plan), 'utf8')); return { ...p, lots: p.lots.slice(0, 5), landmarks: [], trees: [] }; };
    const own = ['venice', 'paris', 'cairo'].map((id) => { const uniforms = { ...shared }; buildStreetScene(small(id), () => 5, { uniforms }); return uniforms; });
    expect(own.map((u) => u.uPlainTile.value)).toEqual([0, 1, 0]);
    expect(own[2].uFlat.value.x).toBeCloseTo(STYLES.cairo.wash.lift);
    expect(own[0].uFlat.value.x).not.toBeCloseTo(STYLES.cairo.wash.lift);
    expect([shared.uPlainTile.value, shared.uInkAir.value.z]).toEqual([0, 0]);   // Rome's pen and tiles stay as they were
    expect(own[0].uCenterW).toBe(shared.uCenterW);   // the camera's numbers stay shared
  });
});
