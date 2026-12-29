// The trees of the other cities in the street scene (2026-12-22): fillTrees/applyKit take each tree's species from the
// plan; Rome, which names only pines and cypresses, draws byte for byte as before (fixtures/rome-trees-baseline.json was
// recorded from the scene before the species came in; its views again on 2026-12-24, when the Palatine's 66 trees joined, when
// the fora came (six trees over 590 m off went, some of the hill's moved) and when the far town was sown anew, far-roofs.js (a few
// give way to its blocks): the town's own kept their places and numbers; on 2026-12-25 each tree got its own width and lean, the
// counts in every view the same; on 2026-12-29 a tree keeps its drawing a little past where it changes, and none of the middle ones is
// drawn in full to save a call: a few more in the second and third view; later that day the furthest went over to a lighter
// drawing, level 3: levels 2 and 3 together hold what level 2 held).
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { plantList, makePlant } from '../plants.js';
import { buildStreetScene } from '../street-scene.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const plan = JSON.parse(fs.readFileSync(path.join(here, '../../../../../public/map-cities/rome/plan.json'), 'utf8'));
const baseline = JSON.parse(fs.readFileSync(path.join(here, 'fixtures/rome-trees-baseline.json'), 'utf8'));
const h = (arr) => Array.prototype.reduce.call(arr, (s, v, i) => (s + v * ((i % 97) + 1)) % 1e9, 0).toFixed(3);

describe('the street scene draws each tree as its species', () => {
  it('leaves Rome as it was, byte for byte: its plants and its trees in every view', () => {
    for (const [key, maker, args] of plantList()) {
      const g = makePlant(maker, args);
      expect(['position', 'normal', 'aCard', 'aTone'].map((n) => h(g.getAttribute(n).array)).join(',') + ',' + h(g.index.array), key).toBe(baseline.plants[key]);
    }
    const ground = () => 20;
    const g = buildStreetScene(plan, ground, { groundFar: ground, kit: { ready: true, get: () => null } });
    const trees = () => { const out = {}; g.traverse((o) => { if (o.isInstancedMesh && /^(pine|cypress)-/.test(o.name)) out[o.name] = o.count + ':' + h(o.instanceMatrix.array.subarray(0, o.count * 16)); }); return out; };
    const views = [trees()];
    g.userData.uniforms.uEye.value.set(0, 30, 0);
    for (const v of [{ eye: [0, 0], forward: [1, 0] }, { eye: [-300, 200], forward: [0.6, -0.8] }]) { g.userData.updateNear({ ...v, ahead: 40 }); views.push(trees()); }
    expect(views).toEqual(baseline.views);
    const names = []; g.traverse((o) => { if (o.isInstancedMesh && /^[a-z]+-\d-\d$/.test(o.name)) names.push(o.name.split('-')[0]); });
    expect([...new Set(names)].sort()).toEqual(['cypress', 'pine']);
  }, 60000);

  it('draws a town\'s palms and figs from its plan, the unknown as planes, and never a trunk in a house', () => {
    const LAT0 = 30.0444, LNG0 = 31.2357, ground = () => 10;
    const lng = LNG0 + 0.0001, lat = LAT0;
    const lots = [{ id: 'l0', floors: 2, roof: 'flat', seed: 1, polygon: [[lng, lat], [lng + 0.0002, lat], [lng + 0.0002, lat + 0.0002], [lng, lat + 0.0002]], front: [lng + 0.0001, lat] }];
    const trees = [
      { lng: LNG0 - 0.0003, lat: LAT0, species: 'palm', height_m: 14 },
      { lng: LNG0 - 0.0005, lat: LAT0 + 0.0002, species: 'fig', height_m: 9 },
      { lng: LNG0 - 0.0006, lat: LAT0 - 0.0002, species: 'baobab', height_m: 10 },
      { lng: lng + 0.0001, lat: lat + 0.0001, species: 'palm', height_m: 14 },       // in the house: not drawn
    ];
    const g = buildStreetScene({ origin: [LNG0, LAT0], lots, trees }, ground, { kit: { ready: true, get: () => null } });
    g.userData.updateNear({ eye: [-30, 0], forward: [1, 0], ahead: 20 });
    const shown = {}; g.traverse((o) => { if (o.isInstancedMesh && /^[a-z]+-\d-\d$/.test(o.name) && o.count) shown[o.name.split('-')[0]] = (shown[o.name.split('-')[0]] ?? 0) + o.count; });
    expect(shown).toEqual({ palm: 1, fig: 1, plane: 1 });
    expect(g.userData.grounds().trees.length).toBe(3);
  });
});
