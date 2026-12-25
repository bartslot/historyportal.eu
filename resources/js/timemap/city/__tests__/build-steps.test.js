// Step 15 (Bart 12-21: "theres a big lag when zooming in", "can you please make it smooth when zooming in?"): the town is
// built in small steps ahead of the rise, its plants are grown in a worker, and the near ring's houses are built a few
// milliseconds a frame. None of it may change what is drawn.
import { describe, it, expect } from 'vitest';
import { buildStreetScene, buildStreetSceneSteps } from '../street-scene.js';
import { plantList, makePlant, plantData, plantGeometry } from '../plants.js';

const LAT0 = 41.8857, LNG0 = 12.4935;
const ground = (lng, lat) => 40 - (lat - LAT0) * 110574 * 0.1 + (lng - LNG0) * 83000 * 0.05;
const lots = [];
for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) {
  const lng = LNG0 + i * 0.00013, lat = LAT0 + j * 0.00022;
  lots.push({ id: `l${i}.${j}`, floors: 2 + ((i + j) % 3), roof: ['gable', 'hip', 'lean'][(i + j) % 3], shops: i === 0, seed: 10 * i + j,
    polygon: [[lng, lat], [lng + 0.00012, lat], [lng + 0.00012, lat + 0.0002], [lng, lat + 0.0002]], front: [lng + 0.00006, lat] });
}
const data = { origin: [LNG0, LAT0], lots, trees: [{ lng: LNG0 - 0.0003, lat: LAT0, species: 'pine', height_m: 12 }, { lng: LNG0 - 0.0004, lat: LAT0 + 0.0002, species: 'cypress', height_m: 9 }] };
const groundFar = (lng, lat) => ground(lng, lat);
const lowAt = (lng, lat) => ground(lng, lat) - 5;

/** Everything a scene would draw, as one string: names, kinds and every attribute and index, as far as it is drawn (what lies past the
 *  draw range is what an earlier view left there). */
const digest = (g) => {
  const out = [];
  g.traverse((o) => {
    out.push(`${o.name}:${o.type}:${o.count ?? ''}:${o.visible}`);
    const geo = o.geometry;
    if (!geo) return;
    for (const [k, a] of Object.entries(geo.attributes)) out.push(k, a.array.length, Array.prototype.reduce.call(a.array, (s, v, i) => (s + v * ((i % 97) + 1)) % 1e9, 0).toFixed(3));
    if (geo.index) { const n = Math.min(geo.index.count, geo.drawRange.count); out.push('index', n, geo.index.array.subarray(0, n).reduce((s, v, i) => (s + v * ((i % 97) + 1)) % 1e9, 0)); }
  });
  return out.join('|');
};

describe('the town built in steps (step 15)', () => {
  it('gives the same scene as the build in one go, over many small steps', () => {
    const opts = () => ({ groundFar, lowAt, kit: { ready: true, get: () => null } });
    const whole = buildStreetScene(data, ground, opts());
    const steps = buildStreetSceneSteps(data, ground, opts());
    let r = steps.next(), n = 0;
    while (!r.done) { n++; r = steps.next(); }
    expect(n).toBeGreaterThan(lots.length + 15);     // a step per house, per plant, per district at least
    expect(digest(r.value)).toBe(digest(whole));
    for (const g of [whole, r.value]) {
      g.userData.uniforms.uEye.value.set(20, 6, 10);
      g.userData.updateNear({ eye: [20, 10], forward: [1, 0], ahead: 20 });
    }
    expect(digest(r.value)).toBe(digest(whole));
    expect(JSON.stringify(r.value.userData.stats())).toBe(JSON.stringify(whole.userData.stats()));
  });

  it('plants grown elsewhere (the worker\'s arrays) are the very same plants', () => {
    const made = new Map();
    for (const [key, maker, args] of plantList()) {
      const g = makePlant(maker, args);
      const back = plantGeometry(structuredClone(plantData(g)));
      for (const name of ['position', 'normal', 'aCard', 'aTone']) expect(Array.from(back.getAttribute(name).array)).toEqual(Array.from(g.getAttribute(name).array));
      expect(Array.from(back.index.array)).toEqual(Array.from(g.index.array));
      expect(back.userData).toEqual(g.userData);
      made.set(key, back);
    }
    const a = buildStreetScene(data, ground, { kit: { ready: true, get: () => null } });
    const b = buildStreetScene(data, ground, { kit: { ready: true, get: () => null }, plants: made });
    for (const g of [a, b]) g.userData.updateNear({ eye: [0, 0], forward: [1, 0], enabled: false });
    expect(digest(b)).toBe(digest(a));
  });

  it('the near ring with a time budget fills once its houses are built, the same ring', () => {
    const a = buildStreetScene(data, ground), b = buildStreetScene(data, ground);
    const view = { eye: [20, 10], forward: [1, 0], ahead: 20 };
    expect(a.userData.updateNear(view)).toBe(true);
    // no time at all: nothing built, the ring stays as it was (empty) and the far houses draw on
    expect(b.userData.updateNear({ ...view, budget: -1 })).toBe(false);
    expect(b.userData.stats().nearHouses).toBe(0);
    // built ahead (prepareNear), then its lines and fittings one frame, and filled in the next
    expect(b.userData.prepareNear(view)).toBe(true);
    expect(b.userData.updateNear({ ...view, budget: -1 })).toBe(false);
    expect(b.userData.nearPending).toBe(true);
    expect(b.userData.updateNear({ ...view, budget: -1 })).toBe(true);
    expect(b.userData.nearPending).toBe(false);
    expect(digest(b)).toBe(digest(a));
  });
  it('a ring that changes every frame (a quick flight) still fills, one frame late', () => {
    const b = buildStreetScene(data, ground), at = (x) => ({ eye: [x, 10], forward: [1, 0], ahead: 20, budget: -1 });
    for (const x of [20, 60, 100]) b.userData.prepareNear(at(x));
    expect(b.userData.updateNear(at(20))).toBe(false);
    expect(b.userData.updateNear(at(60))).toBe(true);
  });
});
