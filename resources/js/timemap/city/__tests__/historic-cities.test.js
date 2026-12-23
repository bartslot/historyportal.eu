import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import catalogue from '../../landmarks.json';
import { buildStreetScene, startView } from '../street-scene.js';
import { buildPartsFar } from '../monument-icon.js';
import { createCityUniforms } from '../wash-material.js';
import { shipCredit } from '../ships.js';
import { STYLES } from '../styles.js';
import { buildVernacular } from '../vernacular.js';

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

describe('tiled roofs', () => {
  // two parts of a split roof ending on one wall each have their own gable: one of them was left open, and the framing hung before tiles
  it('fills the wall behind every timber of a gable', () => {
    const plan = JSON.parse(readFileSync(resolve(root, 'public/map-cities/paris/plan.json'), 'utf8'));
    const o = plan.lots[0].polygon[0], kx = 111320 * Math.cos((o[1] * Math.PI) / 180);
    const local = ([lng, lat]) => [(lng - o[0]) * kx, -(lat - o[1]) * 110574];
    let timbers = 0, open = 0;
    for (const l of plan.lots.filter((x) => x.polygon.length > 4).slice(0, 120)) {
      const h = buildVernacular({ ...l, polygon: l.polygon.map(local), front: l.front ? local(l.front) : undefined }, 0, null, undefined, { detail: false }, STYLES.paris);
      const tris = [];
      for (let v = 0; v < h.mats.length; v += 3) if (h.mats[v] !== 1) tris.push({ timber: h.mats[v] === 2, n: [h.normals[v * 3], h.normals[v * 3 + 2]], p: [0, 1, 2].map((k) => [0, 1, 2].map((j) => h.positions[(v + k) * 3 + j])) });
      for (const t of tris) {
        if (!t.timber) continue;
        const c = [0, 1, 2].map((j) => (t.p[0][j] + t.p[1][j] + t.p[2][j]) / 3), ax = Math.abs(t.n[0]) > Math.abs(t.n[1]) ? 2 : 0;
        const side = (a, b) => (b[ax] - a[ax]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[ax] - a[ax]);
        const wall = tris.some((u) => {
          if (u.timber || u.n[0] * t.n[0] + u.n[1] * t.n[1] < 0.99 || Math.abs((u.p[0][0] - c[0]) * t.n[0] + (u.p[0][2] - c[2]) * t.n[1]) > 0.6) return false;
          const s = [side(u.p[0], u.p[1]), side(u.p[1], u.p[2]), side(u.p[2], u.p[0])];
          return s.every((x) => x > -1e-3) || s.every((x) => x < 1e-3);
        });
        timbers++;
        if (!wall) open++;
      }
    }
    expect(timbers).toBeGreaterThan(1000);
    expect(open / timbers).toBeLessThan(0.0005);
  });

  // a corner that stood twice in a roof's ring gave an eave without length, and a third of the roofs lost their tile courses
  it.each(['cordoba', 'paris', 'florence', 'venice'])('%s: the tiles run along the eave and up the slope, at their true size', (id) => {
    const plan = JSON.parse(readFileSync(resolve(root, `public/map-cities/${id}/plan.json`), 'utf8'));
    const o = plan.lots[0].polygon[0], kx = 111320 * Math.cos((o[1] * Math.PI) / 180);
    const local = ([lng, lat]) => [(lng - o[0]) * kx, -(lat - o[1]) * 110574];
    let slopes = 0, askew = 0;
    for (const [i, l] of plan.lots.slice(0, 400).entries()) {
      let s = i + 1;
      const rand = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
      const h = buildVernacular({ ...l, polygon: l.polygon.map(local), front: l.front ? local(l.front) : undefined }, 0, null, rand, { detail: false }, STYLES[id]);
      for (let v = 0; v < h.mats.length; v += 3) {
        if (h.mats[v] !== 1) continue;
        const P = (k) => [0, 1, 2].map((j) => h.positions[(v + k) * 3 + j] - h.positions[v * 3 + j]), U = (k) => [0, 1].map((j) => h.ruvs[(v + k) * 2 + j] - h.ruvs[v * 2 + j]);
        const [b, c, ub, uc] = [P(1), P(2), U(1), U(2)];
        const area = Math.hypot(b[1] * c[2] - b[2] * c[1], b[2] * c[0] - b[0] * c[2], b[0] * c[1] - b[1] * c[0]);
        if (area < 1) continue;
        slopes++;
        if (Math.abs(Math.abs(ub[0] * uc[1] - ub[1] * uc[0]) / area - 1) > 0.2) askew++;
      }
    }
    expect(slopes).toBeGreaterThan(300);
    expect(askew / slopes).toBeLessThan(0.01);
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
