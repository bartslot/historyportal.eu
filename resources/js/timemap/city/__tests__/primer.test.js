// The hamlet drawn into one pixel before the first flight (primer.js) has every shader a town is drawn with; what a town has of its own
// (Rome's tombs on the Appia) is named here, so a new material that would stop the flight shows up as a failure.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { buildStreetScene } from '../street-scene.js';
import { primerSteps } from '../primer.js';
import { rehearsal, chipGate } from '../rehearse.js';

const pub = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../../../../public/map-cities');
const read = (f) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null);
const kit = { ready: true, get: () => null }, flat = () => 20, view = { eye: [0, 0], forward: [1, 0], ahead: 40, enabled: true, budget: 1e6 };
const run = (steps) => { let r; do r = steps.next(); while (!r.done); return r.value; };
/** What makes a shader another one to the graphics chip: its source, its defines, how it is laid down, what its corners carry. */
const shaders = (group) => {
  const out = new Map();
  group.traverse((o) => {
    if (!o.material) return;
    const m = o.material, corners = Object.entries(o.geometry.attributes).map(([n, a]) => n + a.itemSize + (a.array ?? a.data.array).constructor.name + !!a.normalized).sort();
    out.set(JSON.stringify([m.vertexShader, m.fragmentShader, m.defines ?? {}, !!o.isInstancedMesh, !!o.instanceColor, m.side, m.transparent, m.blending, m.depthWrite, corners]), o.name);
  });
  return out;
};

describe('the hamlet before the first flight', () => {
  it('has every shader of the towns', () => {
    const towns = ['rome', 'cordoba', 'venice', 'paris'], ready = shaders(run(primerSteps(towns, { kit })));
    for (const t of towns) {
      const plan = read(`${pub}/${t}/plan.json`), g = buildStreetScene(plan, flat, { kit, water: read(`${pub}/${t}/water.geojson`), groundFar: flat, lowAt: flat });
      g.userData.updateNear(view);
      expect([...shaders(g)].filter(([k, name]) => !ready.has(k) && !/^tombs/.test(name)).map(([, name]) => name), t).toEqual([]);
    }
  }, 120000);
});

it('a rehearsal draws one of what has none yet, and puts it back', () => {
  const scene = new THREE.Scene(), g = new THREE.InstancedBufferGeometry(), drawn = [];
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3)); g.instanceCount = 0;
  const crowd = new THREE.Mesh(g, new THREE.MeshBasicMaterial()), pool = new THREE.InstancedMesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial(), 4);
  const sun = new THREE.DirectionalLight();
  pool.count = 0; crowd.visible = false; scene.add(crowd, pool, sun);
  const again = rehearsal({ getViewport() {}, setViewport() {}, render: () => drawn.push([sun.visible, crowd.visible && g.instanceCount, pool.visible && pool.count]) }, scene);
  expect([again([scene], 1), again([scene], 1), again([scene], 1)]).toEqual([1, 1, 0]);
  expect(drawn).toEqual([[true, 1, false], [true, false, 1]])   // the sun as in the town: without it three makes other programs;
  expect([g.instanceCount, pool.count, crowd.visible, pool.visible]).toEqual([0, 0, false, true]);
});

it('the next thing waits until the graphics chip has done the last', () => {
  let state = 'busy';
  const gl = { TIMEOUT_EXPIRED: 'busy', fenceSync: () => ({}), flush() {}, deleteSync() {}, clientWaitSync: () => state }, gate = chipGate(gl);
  expect(gate.free()).toBe(true);
  gate.set();
  expect(gate.free()).toBe(false);
  state = 'done';
  expect(gate.free()).toBe(true);
});
