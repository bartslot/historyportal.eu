/** Points in one part: some 5 ms of copying on a fast machine. */
export const POINTS_AT_ONCE = 6000;
const points = (c) => (typeof c?.[0] === 'number' ? 1 : typeof c?.[0]?.[0] === 'number' ? c.length : (c ?? []).reduce((n, q) => n + points(q), 0));
/** Features in lots of at most so many points (a single bigger one goes alone). */
export function lots(features, most = POINTS_AT_ONCE) {
  const out = [];
  let left = 0;
  for (const f of features) {
    const n = points(f.geometry?.coordinates);
    if (n > left) { out.push([]); left = most; }
    out.at(-1).push(f);
    left -= n;
  }
  return out;
}

/**
 * Many small GeoJSON sources kept as one on the map. MapLibre works out the hills again for every source on every frame:
 * Rome's ground in 18 sources of its own took 19.5 ms a frame on a Mac, in one 12.0, with the same pixels
 * (tmp-review/cities-check-3, 2026-12-24). The ground's code (ground-style.js, appia-ground.js) still names its own
 * sources; here each becomes a mark (`src`) on its features in a shared source, and a filter on its layers.
 *
 * @param {object} real the map: addSource, getSource, removeSource, addLayer (its addSource cuts the tiles once)
 * @param {(id: string) => string|null} groupOf the shared source an id goes into; null: it stays a source of its own.
 *   Sources filled in later belong in a group apart, or their coming cuts the whole ground again.
 * @param {{inParts?: () => boolean}} [opts] inParts: whether what is new goes over in small parts, one after the other, instead of
 *   the whole shared source at once. Rome's ground in one message is 100 ms of copying (MapLibre walks it number by number)
 *   just as the class sets off; while the class is still high up nobody sees the parts come in.
 * @returns {{addSource: Function, getSource: Function, removeSource: Function, addLayer: Function}}
 */
export function oneSource(real, groupOf, { inParts = () => false } = {}) {
  const parts = new Map(), dirty = new Set();   // id -> { group, data }; the groups to send again
  const featuresOf = (d) => (d?.type === 'FeatureCollection' ? d.features : d?.type === 'Feature' ? [d] : d ? [{ type: 'Feature', properties: {}, geometry: d }] : []);
  const inGroup = (group) => [...parts].filter(([, p]) => p.group === group);
  const there = new Map();   // group -> Map(id -> the numbers its features went over with), as the map has them
  const busy = new Set();
  let number = 0;            // a feature's own number, to take it away by
  const marked = (src, p) => { p.sent = p.data; p.ids = []; return featuresOf(p.data).map((f) => { p.ids.push(++number); return { ...f, id: number, properties: { ...f.properties, src } }; }); };
  const whole = (group) => {
    const features = [], ids = new Map();
    for (const [src, p] of inGroup(group)) { features.push(...marked(src, p)); ids.set(src, p.ids); }
    there.set(group, ids);
    try { real.getSource(group)?.setData({ type: 'FeatureCollection', features }); } catch (_) { /* the map is gone */ }
  };
  // what changed since, a part at a time, each once the worker has the last
  const parted = async (group) => {
    if (busy.has(group)) return;
    busy.add(group);
    try {
      for (;;) {
        const source = real.getSource(group), ids = there.get(group) ?? new Map();
        if (!source) { there.delete(group); return; }
        there.set(group, ids);
        const remove = [], add = [];
        for (const [src, old] of ids) if (parts.get(src)?.ids !== old || parts.get(src).sent !== parts.get(src).data) { for (const n of old) remove.push(n); ids.delete(src); }
        for (const [src, p] of inGroup(group)) if (!ids.has(src)) { for (const f of marked(src, p)) add.push(f); ids.set(src, p.ids); }
        if (!remove.length && !add.length) return;
        for (const some of lots(add)) {
          await source.updateData({ ...(remove.length ? { remove: remove.splice(0) } : {}), add: some });
          if (real.getSource(group) !== source) break;
        }
        if (remove.length) await source.updateData({ remove });
      }
    } catch (_) {
      whole(group);   // not taken: all of it, as before
    } finally { busy.delete(group); }
  };
  // one send for everything that comes in the same task
  const send = (group) => {
    if (dirty.has(group)) return;
    dirty.add(group);
    queueMicrotask(() => {
      dirty.delete(group);
      let source = null;
      try { source = real.getSource(group); } catch (_) { return; /* the map is gone */ }
      if (busy.has(group)) return;                                    // it looks again when it is done
      if (typeof source?.updateData === 'function' && inParts()) parted(group); else whole(group);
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
      if (inGroup(p.group).length) send(p.group); else { real.removeSource(p.group); there.delete(p.group); }
    },
    addLayer(layer, before) {
      const p = parts.get(layer.source);
      if (!p) { real.addLayer(layer, before); return; }
      const mine = ['==', ['get', 'src'], layer.source];
      real.addLayer({ ...layer, source: p.group, filter: layer.filter ? ['all', mine, layer.filter] : mine }, before);
    },
  };
}
