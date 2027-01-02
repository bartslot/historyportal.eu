// @vitest-environment node
// Bart, 2026-12: "please make it smooth when zooming in". The town's sums are done in a worker (town-worker.js); what is drawn
// must stay the very same, and a worker that fails must cost nothing but the time it was meant to save.
import { describe, it, expect, vi } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { buildStreetScene } from '../street-scene.js';
import { townWork, GROUND_WORK } from '../town-work.js';
import { buffersIn, fromPieces, inPieces, joinShares } from '../town-data.js';
import { heightSampler, townHeights, lat2y, lon2x } from '../dem-heights.js';
import { askShares, askTown, crew, masonsFor, nearFrom, sharesFor } from '../crew.js';
import { planField, keepField } from '../plan-field.js';
import { drain, PICTURES } from '../ground-style.js';

/** What comes back over postMessage: a copy, its buffers handed over. */
const posted = (v) => structuredClone(v, { transfer: [...buffersIn(v)] });
/** Heights as the archive gives them: two zooms of tiles, a hill in them. */
const hill = (origin) => [14, 13].map((zoom) => {
  const n = 2 ** zoom, cx = Math.floor(lon2x(origin[0], n)), cy = Math.floor(lat2y(origin[1], n)), tiles = new Map(), size = 64;
  for (let x = cx - 1; x <= cx + 1; x++) for (let y = cy - 1; y <= cy + 1; y++) {
    const h = new Float32Array(size * size);
    for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) h[j * size + i] = 30 + 8 * Math.sin((x + i / size) * 5 * 2 ** (14 - zoom)) + 6 * Math.cos((y + j / size) * 4 * 2 ** (14 - zoom));
    tiles.set(`${x}/${y}`, { h, size });
  }
  return { zoom, tiles };
});
/** Everything a scene would draw, as lines: names, kinds, every attribute and index, as far as it is drawn (what lies past the
 *  draw range or the instance count is what an earlier ring left there). */
const digest = (g) => {
  const out = [], sum = (a, n) => { let s = 0; for (let i = 0; i < n; i++) s = (s + a[i] * ((i % 97) + 1)) % 1e9; return s.toFixed(3); };
  g.traverse((o) => {
    out.push(`${o.name}:${o.type}:${o.count ?? ''}:${o.visible}`);
    const geo = o.geometry;
    if (o.instanceMatrix) out.push(`matrix ${sum(o.instanceMatrix.array, 16 * o.count)}`);
    if (!geo) return;
    const instances = Math.min(o.count ?? Infinity, geo.instanceCount ?? Infinity);
    for (const [k, a] of Object.entries(geo.attributes)) {
      const d = a.data, n = a.isInterleavedBufferAttribute || a.isInstancedBufferAttribute ? Math.min(a.count, instances) : a.count;
      const flat = d ? Array.from({ length: n * a.itemSize }, (_, i) => a.getComponent((i / a.itemSize) | 0, i % a.itemSize)) : a.array;
      out.push(`${o.name} ${k} ${a.itemSize} ${a.normalized} ${(d ?? a).array.constructor.name} ${n} ${sum(flat, n * a.itemSize)}`);
    }
    if (geo.index) { const n = Math.min(geo.index.count, geo.drawRange.count); out.push(`${o.name} index ${n} ${sum(geo.index.array, n)}`); }
  });
  return out;
};
const townOf = (id) => {
  const f = `public/map-cities/${id}/plan.json`;
  return existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : null;
};
const LAT0 = 41.8857, LNG0 = 12.4935, lots = [];
for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) {
  const lng = LNG0 + i * 0.00013, lat = LAT0 + j * 0.00022;
  lots.push({ id: `l${i}.${j}`, floors: 2 + ((i + j) % 3), roof: ['gable', 'hip', 'lean'][(i + j) % 3], shops: i === 0, seed: 10 * i + j,
    polygon: [[lng, lat], [lng + 0.00012, lat], [lng + 0.00012, lat + 0.0002], [lng, lat + 0.0002]], front: [lng + 0.00006, lat] });
}
const small = { origin: [LNG0, LAT0], lots, trees: [{ lng: LNG0 - 0.0003, lat: LAT0, species: 'pine', height_m: 12 }] };

/** Where two values differ; arrays of numbers byte by byte (vitest takes minutes over a hundred megabytes). */
const unlike = (a, b, at = '') => {
  if (ArrayBuffer.isView(a) && ArrayBuffer.isView(b)) return a.constructor === b.constructor && Buffer.compare(Buffer.from(a.buffer, a.byteOffset, a.byteLength), Buffer.from(b.buffer, b.byteOffset, b.byteLength)) === 0 ? [] : [at];
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return Object.is(a, b) ? [] : [at];
  return [...new Set([...Object.keys(a), ...Object.keys(b)])].flatMap((k) => unlike(a[k], b[k], `${at}.${k}`)).slice(0, 5);
};
const lotsOf = (data) => buildStreetScene(data, () => 0, {}).userData.stats().houses;

describe('a town worked out elsewhere', () => {
  for (const [name, data] of [['a few houses', small], ['paris', townOf('paris')]]) {
    it.skipIf(!data)(`is the very same scene: ${name}`, () => {
      const parts = hill(data.origin), h = townHeights(data, heightSampler(parts)), common = { groundFar: h.groundFar, lowAt: h.lowAt, kit: { ready: true, get: () => null } };
      const here = buildStreetScene(data, h.groundAt, common);
      const { made, near } = townWork(JSON.parse(JSON.stringify(data)), { parts: structuredClone(parts) });
      const asked = [];
      const there = buildStreetScene(data, h.groundAt, { ...common, made: posted(made), near: (list, done) => { asked.push(...list); for (const [i, e] of list) done(i, e, posted(near(i, e))); return true; } });
      expect(digest(there)).toEqual(digest(here));
      const at = here.userData.local(data.lots[0].front ?? data.lots[0].polygon[0]);
      for (const g of [here, there]) for (let k = 0; k < 400; k++) { g.userData.updateNear({ eye: at, forward: [1, 0], ahead: 20, enabled: true, budget: 1e6 }); if (!g.userData.nearPending) break; }
      expect(asked.length).toBeGreaterThan(0);
      expect(digest(there)).toEqual(digest(here));
      expect(JSON.stringify(there.userData.stats())).toBe(JSON.stringify(here.userData.stats()));
    });
  }

  for (const [name, data, n] of [['a few houses', small, 2], ['paris', townOf('paris'), 4]]) {
    it.skipIf(!data)(`is the very same town when ${n + 1} work on it: ${name}`, () => {
      const parts = hill(data.origin), part = (share) => posted(townWork(data, { parts, share }).made);
      const [rest, ...shares] = sharesFor(n).map(part);
      expect(shares.reduce((k, s) => k + (s.shrubs?.filter(Boolean).length ?? 0), 0)).toBe(lotsOf(data));   // every house once
      expect(unlike(joinShares(rest, shares), posted(townWork(data, { parts }).made))).toEqual([]);
    });
  }

  it('asks the crews for a share each, and one alone for all of it', async () => {
    const hand = (name, works = true) => ({ works: () => works, rested: false, rest() { this.rested = true; }, asked: [], ask(op, given) { if (op === 'town') this.asked.push(given.share); return Promise.resolve(op === 'town' ? { name, tiles: [], inked: [], shrubs: [] } : true); } });
    const now = (f) => queueMicrotask(f), a = hand('a'), b = hand('b'), c = hand('c');
    expect((await askShares(a, [b, c], { plan: 'p' }, [], now)).name).toBe('a');
    expect([a.asked, b.asked, c.asked]).toEqual([['rest'], [[0, 2]], [[1, 2]]]);
    expect([a.rested, b.rested, c.rested]).toEqual([false, false, true]);   // done, a helper goes; the first helper has the ships to do
    const d = hand('d');
    await askShares(d, [hand('gone', false)], { plan: 'p' }, [], now);
    expect(d.asked).toEqual([undefined]);
    expect([2, 4, 8, 11].map((n) => masonsFor(n))).toEqual([0, 1, 3, 4]);
  });

  it('a house made slim keeps its pen lines', () => {
    const { near } = townWork(small, { parts: hill(small.origin) });
    const h = near(0, true), kept = structuredClone(h);
    expect(posted(h)).toEqual(kept);
    expect(near(0, true)).toEqual(kept);   // and asked again, though the first was handed over
    expect(kept.segs.length % 7).toBe(0);
  });

  it("the ground's sums come back as they were made", () => {
    for (const [name, args] of [['hatch', []], ['yard', [64, '#d9e3bd', '#ecdcbc', '#eadcbd', 1]], ['wash', [64, { seed: 5 }]]]) {
      const a = posted(GROUND_WORK.picture(null, { name, args })), b = drain(PICTURES[name](...args));
      expect(a).toEqual(b);
    }
    const copy = { ...small, lots: [...small.lots] }, own = planField(small);
    keepField(copy, posted(GROUND_WORK.field(small)));
    const back = planField(copy);
    expect(own.dist.length).toBeGreaterThan(0);       // still its own: a field lives on where it was made
    for (const p of [[0, 0], [30, -12], [400, 250], [1e5, 0]]) expect(back.at(...p)).toBe(own.at(...p));
    expect(back.toLngLat(10, 20)).toEqual(own.toLngLat(10, 20));
  });
});

describe('asking the worker', () => {
  const fake = (answer) => {
    const w = { terminate: vi.fn(), postMessage: vi.fn((m) => { const r = answer(m); if (r) queueMicrotask(() => w.onmessage({ data: { id: m.id, ...r } })); }) };
    return w;
  };
  it('answers by number, in any order', async () => {
    const w = fake(() => null), c = crew({ make: () => w });
    const a = c.ask('one'), b = c.ask('two');
    w.onmessage({ data: { id: 2, result: 'B' } }); w.onmessage({ data: { id: 1, result: 'A' } });
    expect(await Promise.all([a, b])).toEqual(['A', 'B']);
    c.stop();
  });
  it('one refusal leaves the rest to it', async () => {
    const c = crew({ make: () => fake((m) => (m.op === 'bad' ? { error: 'no' } : { result: 1 })) });
    await expect(c.ask('bad')).rejects.toThrow('no');
    expect(await c.ask('good')).toBe(1);
    expect(c.works()).toBe(true);
  });
  it('a worker that cannot start, breaks or stays away is given up, and everybody told', async () => {
    const none = crew({ make: () => { throw new Error('blocked'); } });
    await expect(none.ask('x')).rejects.toThrow();
    const w = fake(() => null), broken = crew({ make: () => w }), p = broken.ask('x');
    w.onerror({ message: 'syntax' });
    await expect(p).rejects.toThrow('syntax');
    expect(w.terminate).toHaveBeenCalled();
    await expect(broken.ask('y')).rejects.toThrow('no worker');
    await expect(crew({ make: () => fake(() => null), patience: 5 }).ask('x')).rejects.toThrow('5 ms');
  });
  it('one that rests lets its worker go, not while something is asked, and starts another when needed', async () => {
    const made = [], c = crew({ make: () => { const w = fake((m) => (m.op === 'slow' ? null : { result: made.length })); made.push(w); return w; } });
    expect(c.rest()).toBe(false);
    expect(await c.ask('a')).toBe(1);
    const slow = c.ask('slow');
    expect(c.rest()).toBe(false);
    made[0].onmessage({ data: { id: 2, result: 'done' } });
    expect(await slow).toBe('done');
    expect(c.rest()).toBe(true);
    expect(made[0].terminate).toHaveBeenCalled();
    expect(c.works()).toBe(true);
    expect(await c.ask('b')).toBe(2);
  });
  it('near houses: once refused, they are built on the page from then on', async () => {
    const c = crew({ make: () => fake(({ i }) => (i === 1 ? { error: 'gone' } : { result: { i } })) }), arrived = vi.fn(), done = vi.fn(), near = nearFrom(c, 'plan', arrived);
    expect(near([[0, true]], done)).toBe(true);
    await vi.waitFor(() => expect(done).toHaveBeenCalledWith(0, true, { i: 0 }));
    expect(near([[1, true]], done)).toBe(true);
    await vi.waitFor(() => expect(done).toHaveBeenCalledWith(1, true, null));
    expect(near([[2, true]], done)).toBe(false);
    expect(arrived).toHaveBeenCalledTimes(2);
  });
});

describe('long lists in pieces', () => {
  const town = (n) => ({ lots: Array.from({ length: n }, (_, i) => ({ i })), far: { blocks: Array.from({ length: 2 * n }, (_, i) => i), tiles: ['t'] }, tiles: [], inked: [] });
  it('come out as they went in, and a short list or a share without any stays whole', () => {
    const big = town(700), { rest, pieces } = inPieces(big);
    expect([rest.lots.length, rest.far.blocks.length, pieces.length]).toEqual([0, 0, 3 + 5]);
    expect(big.lots.length).toBe(700);   // the worker still builds houses from its own
    expect(fromPieces(structuredClone(rest), structuredClone(pieces))).toEqual(town(700));
    expect(inPieces(town(20)).pieces).toEqual([]);
    expect(inPieces({ tiles: [] })).toEqual({ rest: { tiles: [] }, pieces: [] });
  });
  it('and the page puts them together before it answers', async () => {
    const { rest, pieces } = inPieces(town(700)), w = { terminate() {}, postMessage: ({ id }) => queueMicrotask(() => { for (const piece of pieces) w.onmessage({ data: { id, piece } }); w.onmessage({ data: { id, result: rest } }); }) };
    expect(await crew({ make: () => w }).ask('town')).toEqual(town(700));
  });
});

describe('the heights go ahead of the town', () => {
  it('to one worker, who hands them on: the others are told how many to wait for', async () => {
    const hand = () => ({ works: () => true, rest: () => true, asked: [], ask(op, given) { this.asked.push([op, given.tiles?.length ?? given.ports?.length ?? given.count]); return Promise.resolve({ tiles: [], inked: [], shrubs: [] }); } });
    const [a, b, c] = [hand(), hand(), hand()], tiles = new Map(Array.from({ length: 8 }, (_, i) => [`${i}/0`, {}]));
    await askShares(a, [b, c], { plan: 'p' }, [{ zoom: 14, tiles }], (f) => queueMicrotask(f));
    expect(a.asked).toEqual([['mates', 2], ['heights', 6], ['heights', 2], ['town', undefined]]);
    expect(b.asked).toEqual([['listen', undefined], ['town', 8]]);
    expect(c.asked).toEqual(b.asked);
  });
  it('in small lots, every zoom in its order, an empty one too', async () => {
    const seen = [], hands = { ask: vi.fn(async (op, g) => { seen.push([op, g.zoom, g.tiles?.length]); return op; }) };
    const parts = [{ zoom: 15, tiles: new Map() }, { zoom: 14, tiles: new Map(Array.from({ length: 14 }, (_, i) => [`${i}/0`, { h: new Float32Array(4), size: 2 }])) }, { zoom: 13, tiles: new Map([['0/0', {}]]) }];
    expect(await askTown(hands, { plan: 'p', bbox: null }, parts, (f) => queueMicrotask(f))).toBe('town');
    expect(seen).toEqual([['heights', 15, 0], ['heights', 14, 6], ['heights', 14, 6], ['heights', 14, 2], ['heights', 13, 1], ['town', undefined, undefined]]);
  });
  it('and a refused lot is not an unheard error: the town is refused', async () => {
    const hands = { ask: vi.fn(() => Promise.reject(new Error('gone'))) };
    await expect(askTown(hands, { plan: 'p' }, [{ zoom: 1, tiles: new Map() }], (f) => queueMicrotask(f))).rejects.toThrow('gone');
  });
});
