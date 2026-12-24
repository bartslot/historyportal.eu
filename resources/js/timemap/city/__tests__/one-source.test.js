import { describe, expect, it } from 'vitest';
import { lots, oneSource } from '../one-source.js';

const fake = () => {
  const sources = new Map(), layers = [], sent = [];
  return { sources, layers, sent,
    addSource: (id, o) => sources.set(id, { ...o, setData: (d) => { sent.push(id); sources.get(id).data = d; } }),
    getSource: (id) => sources.get(id), removeSource: (id) => sources.delete(id), addLayer: (l) => layers.push(l) };
};
const poly = { type: 'Polygon', coordinates: [[[0, 0], [1, 0], [1, 1], [0, 0]]] };
const groupOf = (id) => (id === 'own' ? null : id.startsWith('late') ? 'later' : 'all');

describe('one source for many', () => {
  it('puts each source under its mark in the shared one, sent once, its layers by a filter', async () => {
    const real = fake(), m = oneSource(real, groupOf);
    m.addSource('a', { type: 'geojson', data: { type: 'Feature', properties: { k: 1 }, geometry: poly } });
    m.addSource('b', { type: 'geojson', data: { type: 'FeatureCollection', features: [{ type: 'Feature', properties: {}, geometry: poly }, { type: 'Feature', properties: {}, geometry: poly }] } });
    m.addSource('own', { type: 'geojson', data: poly });
    m.addLayer({ id: 'a-fill', source: 'a', type: 'fill' });
    m.addLayer({ id: 'b-fill', source: 'b', type: 'fill', filter: ['has', 'k'] });
    m.addLayer({ id: 'own-fill', source: 'own', type: 'fill' });
    await Promise.resolve();
    expect([...real.sources.keys()]).toEqual(['all', 'own']);
    expect(real.sent).toEqual(['all']);
    expect(real.sources.get('all').data.features.map((f) => f.properties)).toEqual([{ k: 1, src: 'a' }, { src: 'b' }, { src: 'b' }]);
    expect(real.layers[0]).toMatchObject({ source: 'all', filter: ['==', ['get', 'src'], 'a'] });
    expect(real.layers[1].filter).toEqual(['all', ['==', ['get', 'src'], 'b'], ['has', 'k']]);
    expect(real.layers[2]).toEqual({ id: 'own-fill', source: 'own', type: 'fill' });
  });

  it('what is filled in later leaves the rest alone, and the last one out takes the shared source with it', async () => {
    const real = fake(), m = oneSource(real, groupOf);
    m.addSource('a', { type: 'geojson', data: poly });
    m.addSource('late1', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
    m.addSource('late2', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
    await Promise.resolve();
    real.sent.length = 0;
    m.getSource('late1').setData(poly);
    m.getSource('late2').setData(poly);
    await Promise.resolve();
    expect(real.sent).toEqual(['later']);
    for (const id of ['a', 'late1', 'late2']) m.removeSource(id);
    await Promise.resolve();
    expect(real.sources.size).toBe(0);
    expect(m.getSource('a')).toBeUndefined();
  });

  /** A source that takes changes as MapLibre's does, keeping what it holds. */
  const taking = (refuse = false) => {
    const real = fake(), held = new Map(), said = [];
    const add = real.addSource;
    real.addSource = (id, o) => { add(id, o); Object.assign(real.sources.get(id), {
      setData: (d) => { said.push('whole'); held.clear(); for (const f of d.features) held.set(f.id, f); },
      updateData: async (d) => { await null; if (refuse) throw new Error('no'); said.push([d.remove?.length ?? 0, d.add?.length ?? 0]); for (const n of d.remove ?? []) held.delete(n); for (const f of d.add ?? []) held.set(f.id, f); } }); };
    return { real, held, said, srcs: () => [...held.values()].map((f) => f.properties.src) };
  };
  const many = (n, points) => ({ type: 'FeatureCollection', features: Array.from({ length: n }, (_, i) => ({ type: 'Feature', properties: { i }, geometry: { type: 'LineString', coordinates: Array.from({ length: points }, () => [0, 0]) } })) });
  const settle = async () => { for (let i = 0; i < 60; i++) await null; };

  it('high up it goes over in parts, and only what changed', async () => {
    const t = taking(), m = oneSource(t.real, groupOf, { inParts: () => true });
    m.addSource('a', { type: 'geojson', data: many(5, 2500) });
    m.addSource('b', { type: 'geojson', data: poly });
    await settle();
    expect(t.said).toEqual([[0, 2], [0, 2], [0, 2]]);
    expect(t.srcs()).toEqual(['a', 'a', 'a', 'a', 'a', 'b']);
    expect([...t.held.values()].slice(0, 5).map((f) => f.properties.i)).toEqual([0, 1, 2, 3, 4]);
    t.said.length = 0;
    m.getSource('b').setData(many(3, 2));
    await settle();
    expect(t.said).toEqual([[1, 3]]);
    m.removeSource('a');
    await settle();
    expect(t.srcs()).toEqual(['b', 'b', 'b']);
  });
  it('what comes while parts are on their way is not lost, nor what came close in', async () => {
    let high = true;
    const t = taking(), m = oneSource(t.real, groupOf, { inParts: () => high });
    m.addSource('a', { type: 'geojson', data: many(4, 4000) });
    await null; await null;
    m.addSource('b', { type: 'geojson', data: poly });
    m.getSource('a').setData(poly);
    await settle();
    expect(t.srcs().sort()).toEqual(['a', 'b']);
    high = false;
    m.getSource('b').setData(many(2, 2));
    await settle();
    expect(t.said.at(-1)).toBe('whole');
    high = true;
    m.getSource('b').setData(poly);
    await settle();
    expect(t.srcs().sort()).toEqual(['a', 'b']);
  });
  it('a source that refuses a change gets all of it', async () => {
    const t = taking(true), m = oneSource(t.real, groupOf, { inParts: () => true });
    m.addSource('a', { type: 'geojson', data: many(3, 2) });
    await settle();
    expect(t.said).toEqual(['whole']);
    expect(t.srcs()).toEqual(['a', 'a', 'a']);
  });
  it('lots: by points, a big one alone', () => {
    expect(lots(many(5, 30).features, 60).map((l) => l.length)).toEqual([2, 2, 1]);
    expect(lots([...many(1, 100).features, ...many(1, 2).features], 60).map((l) => l.length)).toEqual([1, 1]);
    expect(lots([])).toEqual([]);
  });
});
