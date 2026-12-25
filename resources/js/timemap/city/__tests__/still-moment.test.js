// What is done while the map stands still before the first flight, and the questions a town asks of every house (near.js).
import { describe, it, expect, vi } from 'vitest';
import { warmHills, townInMind } from '../warm-hills.js';
import { nearLines, insideRings } from '../near.js';

const mapOf = () => {
  const on = {};
  const map = {
    moving: false, terrain: null, sources: new Set(), layers: [], seen: [],
    on: (e, f) => { (on[e] ??= new Set()).add(f); }, once: (e, f) => { (on[e] ??= new Set()).add(f); }, off: (e, f) => { on[e]?.delete(f); },
    say: (e) => [...(on[e] ?? [])].forEach((f) => f()), heard: () => Object.values(on).reduce((n, s) => n + s.size, 0),
    isMoving: () => map.moving, setTerrain: (t) => { map.terrain = t; }, getTerrain: () => map.terrain, addSource: (id) => map.sources.add(id), getSource: (id) => map.sources.has(id), removeSource: (id) => map.sources.delete(id), isSourceLoaded: () => true,
    addLayer: (l) => { map.layers.push(l); map.seen.push(`${l.type}${map.terrain ? '+' : ''}`); }, getLayer: (id) => map.layers.some((l) => l.id === id), removeLayer: () => map.layers.pop(), getLayersOrder: () => ['paper'],
    listImages: () => ['chart-tuft-0-1'], getCenter: () => ({ lng: 12, lat: 42 }), triggerRepaint: vi.fn(),
  };
  return map;
};

describe('the flat hills', () => {
  it('come on when the map rests, go off again, and leave nothing behind', () => {
    const map = mapOf(), done = vi.fn(), w = warmHills(map, () => true, done);
    map.say('idle');
    expect(map.terrain).toBeTruthy();
    map.say('idle');
    let most = 0;
    for (let i = 0; i < 80; i++) { map.say('render'); most = Math.max(most, map.layers.length); }
    expect([map.terrain, map.sources.size, map.layers.length, map.heard(), done.mock.calls.length]).toEqual([null, 0, 0, 0, 1]);
    expect(most).toBe(1);   // one layer at a time: each makes its shaders in a frame of its own
    const kinds = ['symbol', 'fill', 'line', 'line', 'fill', 'line', 'fill', 'hillshade'];
    expect(map.seen).toEqual([...kinds.map((k) => `${k}+`), ...kinds]);
    expect(w.soon()).toBe(null);
  });
  it('make way for a flight that leaves while the layers are being drawn', () => {
    for (const go of [(w, map) => map.say('movestart'), (w) => w.soon()]) {
      const map = mapOf(), w = warmHills(map, () => true);
      map.say('idle'); map.say('idle'); map.say('render');
      expect(map.layers.length).toBe(1);
      go(w, map);
      expect([map.terrain, map.sources.size, map.layers.length, map.heard()]).toEqual([null, 0, 0, 0]);
    }
  });
  it('are brought forward for a flight that leaves before the map rests', async () => {
    const map = mapOf(), w = warmHills(map, () => true), wait = w.soon();
    expect(map.terrain).toBeTruthy();
    map.say('render'); map.say('render');
    await wait;
    expect([map.terrain, map.heard()]).toEqual([null, 0]);
  });
  it('do not hold up a flight on a map without towns', () => {
    const map = mapOf();
    expect(warmHills(map, () => false).soon()).toBe(null);
  });
});

it('a map is about the town at its middle, and about none when two lie as near', () => {
  const rome = { bbox: [12.4, 41.8, 12.6, 42] }, florence = { bbox: [11.2, 43.7, 11.3, 43.8] };
  expect(townInMind({ lng: 12.5, lat: 41.9 }, [florence, rome])).toBe(rome);
  expect(townInMind({ lng: 11.9, lat: 42.85 }, [florence, rome])).toBe(null);
  expect(townInMind({ lng: 0, lat: 0 }, [])).toBe(null);
});

it('near lines and inside rings answer as walking every edge does', () => {
  let s = 7;
  const r = (n) => { s = (s * 16807) % 2147483647; return (s / 2147483647 - 0.5) * n; };
  const rings = [0, 1, 2].map((k) => Array.from({ length: 60 }, (_, i) => { const a = i / 60 * 6.283, d = 120 + 40 * k + r(60); return [60 * k + d * Math.cos(a), d * Math.sin(a)]; }));
  const segs = Array.from({ length: 40 }, () => { const a = [r(900), r(900)]; return [a, [a[0] + r(200), a[1] + r(200)], 4 + Math.abs(r(30))]; });
  const inside = insideRings(rings), near = nearLines(segs);
  for (let i = 0; i < 4000; i++) {
    const x = r(1100), z = r(1100);
    let c = false;
    for (const q of rings) for (let i = 0, j = q.length - 1; i < q.length; j = i++) if ((q[i][1] > z) !== (q[j][1] > z) && x < ((q[j][0] - q[i][0]) * (z - q[i][1])) / (q[j][1] - q[i][1]) + q[i][0]) c = !c;
    expect(inside(x, z)).toBe(c);
    expect(near(x, z)).toBe(segs.some(([a, b, w]) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz) < w; }));
  }
});

it('a rehearsal draws each thing once, a few at a time, and leaves the scene as it was', async () => {
  const THREE = await import('three'), { rehearsal } = await import('../rehearse.js');
  const scene = new THREE.Scene(), town = new THREE.Group(), waits = new THREE.Group(), mesh = () => new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial());
  town.visible = false; waits.userData.linked = false;
  const things = [mesh(), mesh(), mesh()];
  things[1].visible = false;
  waits.add(mesh()); town.add(...things, waits); scene.add(town);
  const drawn = [], renderer = { getViewport: (v) => v.set(0, 0, 9, 9), setViewport: vi.fn(), render: (s) => s.traverseVisible((o) => { if (o.isMesh && o.layers.isEnabled(0)) drawn.push(o); }) };
  const go = rehearsal(renderer, scene);
  expect([go([town], 2), go([town], 2), go([town], 2)]).toEqual([2, 1, 0]);
  expect(drawn).toEqual(things);
  expect([town.visible, things[1].visible, things[0].frustumCulled, things.every((o) => o.layers.isEnabled(0))]).toEqual([false, false, true, true]);
});

it('a town that joins the scene while the primer has its turn is still linked, and each thing once', async () => {
  const { linkList } = await import('../rehearse.js');
  const thing = (linked) => ({ userData: { linked } }), primer = thing(false), town = thing(false), scene = { children: [thing(undefined), primer] };
  const list = linkList(scene);
  scene.children.push(town);
  expect(list.due(primer)).toEqual([primer]);
  expect(list.due(primer)).toBe(null);
  expect(list.due()).toEqual([town]);
  expect(list.due()).toBe(null);
  scene.children[0] = thing(false);     // as many as before, but another one
  expect(list.due()).toEqual([scene.children[0]]);
  scene.children.push(thing(undefined));
  expect(list.due()).toEqual([]);       // a landmark's model joined: the scene is gone through again
});

it('a town goes to the graphics chip in parts, each mesh once, and its drawing ranges come back', async () => {
  const THREE = await import('three'), { sender } = await import('../rehearse.js');
  const shape = (n) => new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(3 * n), 3));
  const town = new THREE.Group(), shared = shape(50), lines = new THREE.InstancedBufferGeometry().setAttribute('position', shared.attributes.position);
  lines.instanceCount = 7; shared.setDrawRange(6, 30);
  for (const g of [shared, shared, shape(100), lines, shape(400)]) town.add(new THREE.Mesh(g));
  const turns = [], renderer = { getViewport: (v) => v.set(0, 0, 9, 9), setViewport: vi.fn(), render: (s) => turns.push(s.children.map((m) => [m.geometry.drawRange.count, m.geometry.instanceCount])) };
  const { send } = sender(renderer);
  expect([send(town, 2000), send(town, 2000), send(town, 2000), send(town, 2000)]).toEqual([false, false, true, true]);
  expect(turns.map((t) => t.length)).toEqual([2, 1, 1]);
  expect(turns.flat().every(([n]) => n === 3)).toBe(true);
  expect([shared.drawRange.start, shared.drawRange.count, lines.instanceCount]).toEqual([6, 30, 7]);
});
