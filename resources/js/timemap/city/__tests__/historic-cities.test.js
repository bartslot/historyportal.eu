import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import catalogue from '../../landmarks.json';
import { buildStreetScene, startView } from '../street-scene.js';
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

// Rome 12-23 (historic-cities review, rounds 4 and 5): "the Colosseum is not in its start view", its top cut off by the frame.
// A click on a town lands on views.start where the plan has one, else on views.hero; Rome's start is the hero's eye lifted.
describe('where a click on a town lands', () => {
  const rome = JSON.parse(readFileSync(file('/map-cities/rome/plan.json'), 'utf8'));
  // the eye of a view (metres east and north of its centre, and up), in a window 941 px high as the plans are drawn for
  const eye = (v) => {
    const lat = 41.889, mpp = (40075000 * Math.cos((lat * Math.PI) / 180)) / (512 * 2 ** v.zoom);
    const d = (0.5 * 941) / Math.tan(((v.fov ?? 36.87) * Math.PI) / 360) * mpp, p = (v.pitch * Math.PI) / 180, b = (v.bearing * Math.PI) / 180;
    const kx = 111320 * Math.cos((lat * Math.PI) / 180);
    return [v.center[0] * kx - Math.sin(b) * d * Math.sin(p), v.center[1] * 110574 - Math.cos(b) * d * Math.sin(p), d * Math.cos(p)];
  };
  it('takes the start view first, then the hero, then the plan view', () => {
    expect(startView(rome)).toBe(rome.views.start);
    expect(startView({ views: { hero: 1 }, view: 2 })).toBe(1);
    expect(startView({ view: 2 })).toBe(2);
    expect(startView({})).toBeNull();
  });
  it("Rome's start is the hero's eye over the start street, looking higher: the hero itself stays for the review loop", () => {
    const { hero, start } = rome.views;
    expect(hero).toEqual({ center: [12.496491, 41.888976], zoom: 19.98, pitch: 74.4, bearing: 277.6, fov: 40 });
    expect(start.bearing).toBe(hero.bearing);
    expect(start.pitch).toBeGreaterThan(hero.pitch + 2);
    expect(start.pitch).toBeLessThanOrEqual(80);   // the map's maxPitch in the street look (lesson-map.js): a higher pitch is clamped
    const [a, b] = [eye(hero), eye(start)];
    expect(Math.hypot(a[0] - b[0], a[1] - b[1])).toBeLessThan(1.5);   // the same eye, to the rounding of the plan (1e-6 degree)
    expect(Math.abs(a[2] - b[2])).toBeLessThan(0.3);
  });
});
