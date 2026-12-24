/**
 * Many small GeoJSON sources kept as one on the map. MapLibre works out the hills again for every source on every frame:
 * Rome's ground in 18 sources of its own took 19.5 ms a frame on a Mac, in one 12.0, with the same pixels
 * (tmp-review/cities-check-3, 2026-12-24). The ground's code (ground-style.js, appia-ground.js) still names its own
 * sources; here each becomes a mark (`src`) on its features in a shared source, and a filter on its layers.
 *
 * @param {object} real the map: addSource, getSource, removeSource, addLayer (its addSource cuts the tiles once)
 * @param {(id: string) => string|null} groupOf the shared source an id goes into; null: it stays a source of its own.
 *   Sources filled in later belong in a group apart, or their coming cuts the whole ground again.
 * @returns {{addSource: Function, getSource: Function, removeSource: Function, addLayer: Function}}
 */
export function oneSource(real, groupOf) {
  const parts = new Map(), dirty = new Set();   // id -> { group, data }; the groups to send again
  const featuresOf = (d) => (d?.type === 'FeatureCollection' ? d.features : d?.type === 'Feature' ? [d] : d ? [{ type: 'Feature', properties: {}, geometry: d }] : []);
  const inGroup = (group) => [...parts].filter(([, p]) => p.group === group);
  // one send for everything that comes in the same task
  const send = (group) => {
    if (dirty.has(group)) return;
    dirty.add(group);
    queueMicrotask(() => {
      dirty.delete(group);
      const features = [];
      for (const [src, p] of inGroup(group)) for (const f of featuresOf(p.data)) features.push({ ...f, properties: { ...f.properties, src } });
      try { real.getSource(group)?.setData({ type: 'FeatureCollection', features }); } catch (_) { /* the map is gone */ }
    });
  };
  return {
    addSource(id, o) {
      const group = o.type === 'geojson' ? groupOf(id) : null;
      if (!group) { real.addSource(id, o); return; }
      if (parts.has(id)) throw new Error(`Source "${id}" already exists.`);
      if (!real.getSource(group)) real.addSource(group, { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      parts.set(id, { group, data: o.data });
      send(group);
    },
    getSource(id) {
      const p = parts.get(id);
      return p ? { setData: (data) => { p.data = data; send(p.group); } } : real.getSource(id);
    },
    removeSource(id) {
      const p = parts.get(id);
      if (!p) { real.removeSource(id); return; }
      parts.delete(id);
      if (inGroup(p.group).length) send(p.group); else real.removeSource(p.group);
    },
    addLayer(layer, before) {
      const p = parts.get(layer.source);
      if (!p) { real.addLayer(layer, before); return; }
      const mine = ['==', ['get', 'src'], layer.source];
      real.addLayer({ ...layer, source: p.group, filter: layer.filter ? ['all', mine, layer.filter] : mine }, before);
    },
  };
}
