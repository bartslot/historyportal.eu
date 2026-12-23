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
