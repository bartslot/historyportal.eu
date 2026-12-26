// The Via Appia in AD 210 (2026-12-23): the road, its tombs and its trees come from plan.json (scripts/city/appia.py);
// tombs are built in the street scene and no tomb stands in a house, a landmark or another tomb.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildTombs, TOMB_SHOW_M } from '../tombs.js';
import { cityIndex, tombFootprint, normRing, mapLocal } from '../no-overlap.js';
import { createCityUniforms } from '../wash-material.js';
import { appiaShadows, appiaWanted, appiaDistance, APPIA_ON_ZOOM, APPIA_OFF_ZOOM } from '../appia-ground.js';
import { addStreetGround } from '../ground-style.js';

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

  // 12-23: the road's ground is on the map only near the road (zooming into Rome 8-12 % slower with it up from zoom 10)
  it('puts its ground on the map only while the view is near the road, with hysteresis', () => {
    const line = plan.appia.line, half = Math.hypot(1672, 941) / 2;
    const hero = plan.views.hero, start = plan.views.start, appia = plan.views.appia;
    const at = (v, zoom = v.zoom) => ({ zoom, center: v.center, pitch: v.pitch, halfDiagPx: half });
    expect(appiaDistance(line, appia.center)).toBeLessThan(30);
    expect(appiaWanted(false, at(appia), line)).toBe(true);
    // the town's views do not show the road: off, whether it was on or not
    for (const v of [hero, start]) for (const was of [false, true]) expect(appiaWanted(was, at(v), line)).toBe(false);
    // from high up over Rome: off under APPIA_ON_ZOOM, on above it, and once on it stays on down to APPIA_OFF_ZOOM
    const rome = { center: [12.4945, 41.8893], pitch: 0 };
    expect(appiaWanted(false, at(rome, 10.6), line)).toBe(false);
    expect(appiaWanted(false, at(rome, APPIA_ON_ZOOM + 0.1), line)).toBe(true);
    expect(appiaWanted(true, at(rome, (APPIA_ON_ZOOM + APPIA_OFF_ZOOM) / 2), line)).toBe(true);
    expect(appiaWanted(false, at(rome, (APPIA_ON_ZOOM + APPIA_OFF_ZOOM) / 2), line)).toBe(false);
    expect(appiaWanted(true, at(rome, APPIA_OFF_ZOOM - 0.1), line)).toBe(false);
  });

  it('lays the town ground without the road, and the road as the view comes near it', async () => {
    const layers = [], sources = new Set(), images = new Set(), on = {};
    let view = { lng: 12.4945, lat: 41.8893, zoom: 10.6, pitch: 0 };
    const map = {
      getStyle: () => ({ layers: [] }), getLayer: (id) => layers.includes(id),
      addLayer: (l, before) => { const i = before ? layers.indexOf(before) : -1; layers.splice(i < 0 ? layers.length : i, 0, l.id); },
      removeLayer: (id) => layers.splice(layers.indexOf(id), 1), getSource: (id) => sources.has(id), addSource: (id) => sources.add(id), removeSource: (id) => sources.delete(id),
      hasImage: (id) => images.has(id), addImage: (id) => images.add(id),
      on: (e, f) => { (on[e] ??= []).push(f); }, off: (e, f) => { on[e] = (on[e] ?? []).filter((g) => g !== f); },
      getCenter: () => ({ lng: view.lng, lat: view.lat }), getZoom: () => view.zoom, getPitch: () => view.pitch, getCanvas: () => ({ clientWidth: 1672, clientHeight: 941 }),
    };
    const remove = addStreetGround(map, plan, undefined, {});
    const appiaIds = () => layers.filter((id) => id.includes('appia'));
    expect(appiaIds()).toEqual([]);
    expect([...sources].some((id) => id.includes('appia'))).toBe(false);
    expect(images.size).toBe(0);   // the pictures come in tasks of their own, later
    const [lng, lat] = plan.views.appia.center;
    view = { lng, lat, zoom: 17, pitch: 60 };
    for (const f of on.moveend) f();
    expect(appiaIds().length).toBe(10);   // its seven and (12-23) the washes of its fields and road, and the kerbs' second pen
    expect(layers.indexOf('m0-appia-street-ink')).toBeLessThan(layers.indexOf('m0-lots-fill'));   // under the 2D plan, as before
    // the pictures come in later tasks, a few milliseconds each
    const want = ['m0-beds', 'm0-paving', 'm0-hatch', 'm0-basoli', 'm0-appia-roadwash', 'm0-appia-fieldwash'];
    for (let i = 0; i < 600 && !want.every((id) => images.has(id)); i++) await new Promise((r) => setTimeout(r, 10));
    for (const id of want) expect(images.has(id)).toBe(true);
    view = { lng: 12.4945, lat: 41.8893, zoom: 11, pitch: 0 };
    for (const f of on.moveend) f();
    expect(appiaIds()).toEqual([]);
    expect([...sources].some((id) => id.includes('appia'))).toBe(false);
    remove();
    expect(on.moveend.length + on.move.length + on.styleimagemissing.length).toBe(0);
  });
});
