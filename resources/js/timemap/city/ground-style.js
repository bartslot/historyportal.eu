// The M0 street's ground, drawn by MapLibre so it drapes on the hills for free: paving, a worn band
// down the middle, earth along the wall feet, then the painted shadows (one sun, baked offline).
import { PAPER, PAVING, PAVING_WORN, DIRT, SHADOW_TINT } from './palette.js';

const hex = (c) => (typeof c === 'string' ? c : `#${c.getHexString()}`);
const feature = (geometry) => ({ type: 'Feature', properties: {}, geometry });

/**
 * @param {import('maplibre-gl').Map} map
 * @param {object} data m0-street.json
 * @param {string} [beforeId]
 * @returns {() => void} remove
 */
export function addStreetGround(map, data, beforeId) {
  const ids = [];
  const before = beforeId && map.getLayer(beforeId) ? beforeId : undefined;
  const add = (key, layer) => {
    if (!data[key]) return;
    const src = `m0-${key}`;
    if (!map.getSource(src)) map.addSource(src, { type: 'geojson', data: feature(data[key]) });
    for (const l of [].concat(layer)) {
      const id = `${src}-${l.type}`;
      map.addLayer({ id, source: src, minzoom: 13.5, ...l }, before);
      ids.push(id);
    }
  };
  const fadeIn = (o) => ['interpolate', ['linear'], ['zoom'], 13.5, 0, 14.3, o];
  // Warm paper under the town (the chart's green wash is for the countryside), feathered out in
  // stacked rings so it has no hard edge. Below the hillshade, so the hills still read.
  const [ox, oy] = data.origin;
  const [cx, cy] = data.colosseum?.center ?? data.origin;
  const mid = [(ox + cx) / 2, (oy + cy) / 2];
  const ring = (r) => {
    const pts = [];
    for (let i = 0; i <= 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      const wob = 1 + 0.08 * Math.sin(a * 3 + 1.3) + 0.05 * Math.sin(a * 7);
      pts.push([mid[0] + (r * wob * Math.cos(a)) / (111320 * Math.cos((mid[1] * Math.PI) / 180)), mid[1] + (r * wob * Math.sin(a)) / 110574]);
    }
    return pts;
  };
  const rings = Array.from({ length: 16 }, (_, i) => ring(230 + i * 16));
  data = { ...data, paper: { type: 'MultiPolygon', coordinates: rings.map((r) => [r]) } };
  const shade = map.getStyle().layers.find((l) => l.type === 'hillshade')?.id;
  if (!map.getSource('m0-paper')) map.addSource('m0-paper', { type: 'geojson', data: feature(data.paper) });
  map.addLayer({ id: 'm0-paper-fill', source: 'm0-paper', type: 'fill', minzoom: 12.5,
    paint: { 'fill-color': PAPER, 'fill-antialias': false, 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 12.5, 0, 14, 0.07] } }, shade || before);
  ids.push('m0-paper-fill');
  add('street', { type: 'fill', paint: { 'fill-color': hex(PAVING), 'fill-opacity': fadeIn(0.9) } });
  add('worn', { type: 'fill', paint: { 'fill-color': hex(PAVING_WORN), 'fill-opacity': fadeIn(0.55) } });
  add('dirt', { type: 'fill', paint: { 'fill-color': hex(DIRT), 'fill-opacity': fadeIn(0.45) } });
  add('shadows', [
    { type: 'fill', paint: { 'fill-color': hex(SHADOW_TINT), 'fill-opacity': fadeIn(0.24), 'fill-antialias': false } },
    { type: 'line', paint: { 'line-color': hex(SHADOW_TINT), 'line-opacity': fadeIn(0.18), 'line-width': 2, 'line-blur': 2 } },
  ]);
  return () => {
    for (const id of ids) if (map.getLayer(id)) map.removeLayer(id);
    for (const k of ['paper', 'street', 'worn', 'dirt', 'shadows']) if (map.getSource(`m0-${k}`)) map.removeSource(`m0-${k}`);
  };
}
