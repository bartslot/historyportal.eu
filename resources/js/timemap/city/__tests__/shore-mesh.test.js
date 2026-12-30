// The water's edge and the green of the historic cities (look army round 3): the drawn water, quays and banks (shore-mesh.js),
// the paving that stops at the water, the fields (country.js) and the sown trees (scripts/city/plant.py).
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { quayRibbon, shoreMeshSteps, shoreFieldSteps, walledAt, lookTurner, LOOK_S } from '../shore-mesh.js';
import { streetFieldSteps, hollow } from '../street-mesh.js';
import { STYLES } from '../styles.js';
import { fieldsSteps } from '../country.js';
import { treeShade } from '../yard-marks.js';
import { cityIndex } from '../no-overlap.js';
import { createCityUniforms } from '../wash-material.js';

const read = (c, f) => JSON.parse(fs.readFileSync(`public/map-cities/${c}/${f}`, 'utf8'));
const localOf = ([lng0, lat0]) => { const kx = 111320 * Math.cos((lat0 * Math.PI) / 180); return ([lng, lat]) => [(lng - lng0) * kx, -(lat - lat0) * 110574]; };
const run = (steps) => { let r = steps.next(), n = 0; while (!r.done) { r = steps.next(); n++; } return [r.value, n]; };
const pairs = (c) => (typeof c[0] === 'number' ? [c] : c.flatMap(pairs));
const town = (c) => { const plan = read(c, 'plan.json'); return { plan, water: read(c, 'water.geojson'), local: localOf(plan.origin), banks: STYLES[c].banks }; };
const partsOf = (g, k) => { const p = g.attributes.position, a = g.attributes.aPart, out = []; for (let i = 0; i < p.count; i++) if (a.getX(i) === k) out.push([p.getX(i), p.getY(i), p.getZ(i)]); return out; };

describe('the ground at a step', () => {
  it('gives way in a hollow or at a foot, never on an even slope', () => {
    expect(hollow((x, z) => 0.4 * x + 0.3 * z, 10, 20)).toBe(0);
    const quay = (x) => (x < 0 ? 0 : 2);
    expect(hollow(quay, -3, 0)).toBeGreaterThan(0.5);   // the water at the foot of a quay: the map's cell ran over it in slivers
    expect(hollow(quay, 3, 0)).toBe(0);
  });
});

describe('the water of the towns', () => {
  it('Venice: a quay on every shore, its poles in the water and in no boat, ships drawn over the sheet', () => {
    const { plan, water, local, banks } = town('venice'), ship = { bearing: 40 };
    const [mesh, steps] = run(shoreMeshSteps(plan, water, local, () => 0, createCityUniforms(), STYLES.venice));
    expect(steps).toBeGreaterThan(50);
    expect(mesh.userData.triangles).toBeLessThan(60000);
    expect(mesh.userData.calls).toBe(2);
    expect(mesh.material.depthWrite).toBe(false);
    expect(mesh.material.transparent).toBe(false);      // so it is drawn before the ships
    expect(mesh.renderOrder).toBeLessThan(0);
    expect(mesh.userData.poles).toBeGreaterThan(20);
    const [f] = run(shoreFieldSteps(plan, water, local, walledAt(banks, local)));
    const poles = partsOf(mesh.geometry, 3);
    expect(poles.filter(([x, , z]) => f.sd(x, z) < 0)).toEqual([]);
    // a ship laid on the first pole drives it away
    const [px, , pz] = poles[0], kx = local([plan.origin[0] + 1, plan.origin[1]])[0];
    ship.at = [plan.origin[0] + px / kx, plan.origin[1] - pz / 110574];
    const [other] = run(shoreMeshSteps(plan, water, local, () => 0, createCityUniforms(), STYLES.venice, [ship]));
    expect(partsOf(other.geometry, 3).filter(([x, , z]) => Math.hypot(x - px, z - pz) < 1)).toEqual([]);
  });

  it('where the water lies level sixteen cells are one, covering the same water; on rolling ground every cell stays', () => {
    const { plan, water, local } = town('baghdad');
    const sheet = (heightAt) => {   // [triangles, square metres] of the drawn water and banks
      const [{ geometry: g }] = run(shoreMeshSteps(plan, water, local, heightAt, createCityUniforms(), { ...STYLES.baghdad, banks: {} }));
      const p = g.attributes.position, i = g.index.array;
      let area = 0;
      for (let k = 0; k < i.length; k += 3) area += Math.abs((p.getX(i[k + 1]) - p.getX(i[k])) * (p.getZ(i[k + 2]) - p.getZ(i[k])) - (p.getX(i[k + 2]) - p.getX(i[k])) * (p.getZ(i[k + 1]) - p.getZ(i[k]))) / 2;
      return [i.length / 3, area];
    };
    const [few, a] = sheet(() => 3), [all, b] = sheet((x) => 3 + 0.02 * x);
    expect(a).toBeCloseTo(b, 0);
    expect(all).toBe(b / 32);
    expect(few).toBeLessThan(all * 0.6);
  });

  it('Florence: a wall along the right bank, a grown bank across the river', () => {
    const { plan, water, local, banks } = town('florence'), walled = walledAt(banks, local);
    const [mesh] = run(shoreMeshSteps(plan, water, local, () => 0, createCityUniforms(), STYLES.florence));
    const wall = partsOf(mesh.geometry, 1);
    expect(wall.length).toBeGreaterThan(50);
    expect(wall.filter(([x, , z]) => !walled(x, z))).toEqual([]);
    expect(mesh.userData.poles).toBe(0);
    const [f] = run(shoreFieldSteps(plan, water, local, walled));
    expect(f.shores.flat().some(([x, z]) => !walled(x, z))).toBe(true);
  });

  it('the paving stops at the water', () => {
    const { plan: real, water, local } = town('venice');
    // a slab laid out over the Grand Canal: the town's own paving keeps to its quays since round 6
    const [x, y] = [12.3356, 45.4377], d = 0.00012, plan = { ...real, squares: { type: 'MultiPolygon', coordinates: [...(real.squares.type === 'Polygon' ? [real.squares.coordinates] : real.squares.coordinates), [[[x - d, y - d], [x + d, y - d], [x + d, y + d], [x - d, y + d], [x - d, y - d]]]] } };
    const [f] = run(shoreFieldSteps(plan, water, local));
    // metres of street out on the canal, read back from the field's patches (32 texels of half a metre)
    const wet = (t) => {
      let n = 0;
      for (const p of t.patches) for (let j = 0; j < 32; j++) for (let i = 0; i < 32; i++) {
        if (t.data[((p.v + j) * t.width + p.u + i) * 4 + 1] > 128 && f.sd(p.x + i / 2, p.z + j / 2) > 1.5) n++;
      }
      return n;
    };
    const cut = run(streetFieldSteps(plan, local, false, water))[0];
    expect(cut.patches.length).toBeGreaterThan(100);
    expect(wet(cut)).toBe(0);
    expect(wet(run(streetFieldSteps(plan, local, false))[0])).toBeGreaterThan(0);   // what it did before
  });

  it('a bridge\'s road runs ashore: no edge of stones or grass across it, the wall itself goes on', () => {
    const lists = () => { const quads = []; let n = 0; const part = []; return { part, quads, put: (p, u, k) => { part.push(k); return n++; }, quad: (...q) => quads.push(part[q[0]]) }; };
    const line = Object.assign([[0, 0], [4, 0], [8, 0], [12, 0], [16, 0]], { side: 1 }), yOf = { water: () => 0, land: () => 3 };
    const count = (bridges) => { const out = lists(); quayRibbon(out, [line], () => true, yOf, { deck: 5, bridges }); return [1, 2].map((k) => out.quads.filter((q) => q === k).length); };
    expect(count([])).toEqual([4, 4]);
    expect(count([[[5, -9], [11, -9], [11, 9], [5, 9]]])).toEqual([4, 2]);
  });
});

describe('the green', () => {
  it('fields lie round the town, none in it', () => {
    const { plan } = town('florence');
    const [f] = run(fieldsSteps(plan, { garden: '#cfdcaa', dirt: '#ecdcbc', yard: '#efe0bc', green: 0.6 }));
    expect(f.features.length).toBeGreaterThan(50);
    expect(f.features.length).toBeLessThan(8000);
    const index = cityIndex({ ...plan, landmarks: [] }), local = localOf(plan.origin);   // a church outside the walls may stand among them
    expect(f.features.flatMap((q) => pairs(q.geometry.coordinates)).filter((p) => index.at(...local(p)).length).length).toBe(0);
  });

  const sownIn = ['cairo', 'florence', 'paris', 'constantinople', 'cordoba', 'alexandria', 'baghdad', 'babylon'];
  it.each(sownIn)('%s: the sown trees stand in no building and in no water', (c) => {
    const { plan, water, local } = town(c), index = cityIndex(plan), sown = plan.trees.filter((t) => t.sown);
    expect(sown.length).toBeGreaterThan(100);
    const at = sown.map((t) => local([t.lng, t.lat]));
    expect(at.filter(([x, z]) => index.at(x, z, (it) => !it.open).length)).toEqual([]);
    const f = run(shoreFieldSteps(plan, water, local))[0];
    if (f) expect(at.filter(([x, z]) => x > f.x0 && z > f.z0 && x < f.x0 + f.W * f.texel && z < f.z0 + f.H * f.texel && f.sd(x, z) > 1)).toEqual([]);
    const own = new Set(plan.trees.filter((t) => !t.sown).map((t) => t.species));
    if (own.size) expect(treeShade(sown).coordinates.length).toBeGreaterThanOrEqual(sown.length);
  });
});

it('the strokes on the water follow the view in steps, and only one laying at a time', () => {
  const v = () => ({ value: { x: 0, y: 0, set(x, y) { this.x = x; this.y = y; } } }), u = { uLook: v(), uLookTo: v(), uTurn: { value: 0 } }, deg = Math.PI / 180;
  const look = lookTurner(10 * deg, u);
  expect(look(35 * deg, 0, false)).toBe(false);          // near enough to the first
  expect(look(100 * deg, 1, false)).toBe(true);
  expect(u.uTurn.value).toBe(0);
  expect(look(250 * deg, 1 + LOOK_S / 2, false)).toBe(true);   // turned on meanwhile: this one is finished first
  expect(u.uTurn.value).toBeCloseTo(0.5);
  expect(look(100 * deg, 1.01 + LOOK_S, false)).toBe(false);
  expect(u.uTurn.value).toBe(0);
  expect([u.uLook.value.x, u.uLook.value.y]).toEqual([Math.sin(100 * deg), -Math.cos(100 * deg)].map((n) => expect.closeTo(n, 6)));
  expect(look(12 * deg, 9, true)).toBe(false);           // out of sight: at once
  expect(u.uLook.value.x).toBeCloseTo(Math.sin(10 * deg));
});
