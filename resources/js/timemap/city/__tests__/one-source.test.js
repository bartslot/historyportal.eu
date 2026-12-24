import { describe, expect, it } from 'vitest';
import { oneSource } from '../one-source.js';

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
});
