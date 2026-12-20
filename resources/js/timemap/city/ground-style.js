// The M0 street's ground, drawn by MapLibre so it drapes on the hills for free: paving, a worn band
// down the middle, earth along the wall feet, then the painted shadows (one sun, baked offline).
import { PAPER, GARDEN, PAVING, PAVING_WORN, DIRT, SHADOW_TINT, INK, PLASTER, ROOF } from './palette.js';

const hex = (c) => (typeof c === 'string' ? c : `#${c.getHexString()}`);
const feature = (geometry) => ({ type: 'Feature', properties: {}, geometry });

/**
 * @param {import('maplibre-gl').Map} map
 * @param {object} data m0-street.json
 * @param {string} [beforeId]
 * @param {{referenceUrl?: string, show?: boolean}} [opts] referenceUrl: reference.json of the city (an old plan laid
 *   on the map at its real position); drawn at 0.6 opacity under the plan, only when show is true (?ref=1). The file
 *   may be absent: a 404 is ignored quietly.
 * @returns {() => void} remove
 */
export function addStreetGround(map, data, beforeId, opts = {}) {
  const ids = [];
  const before = beforeId && map.getLayer(beforeId) ? beforeId : undefined;
  const add = (key, layer) => {
    if (!data[key]) return;
    const src = `m0-${key}`;
    if (!map.getSource(src)) map.addSource(src, { type: 'geojson', data: feature(data[key]) });
    for (const l of [].concat(layer)) {
      const id = `${src}-${l.type}`;
      map.addLayer({ id, source: src, minzoom: 12.8, ...l }, before);
      ids.push(id);
    }
  };
  const fadeIn = (o) => ['interpolate', ['linear'], ['zoom'], 12.8, 0, 13.6, o];
  // Warm paper under the town (the chart's green wash is for the countryside), feathered out in
  // stacked rings so it has no hard edge. Below the hillshade, so the hills still read.
  const [ox, oy] = data.origin;
  const [cx, cy] = data.landmarks?.[0]?.center ?? data.colosseum?.center ?? data.origin;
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
  add('street', { type: 'fill', paint: { 'fill-color': hex(PAVING), 'fill-opacity': fadeIn(0.96) } });
  add('gardens', { type: 'fill', paint: { 'fill-color': GARDEN, 'fill-opacity': fadeIn(0.7) } });
  add('squares', [
    { type: 'fill', paint: { 'fill-color': hex(PAVING), 'fill-opacity': fadeIn(0.96) } },
    { type: 'line', paint: { 'line-color': INK, 'line-opacity': fadeIn(0.3), 'line-width': ['interpolate', ['linear'], ['zoom'], 13, 0.4, 17, 1] } },
  ]);
  add('worn', { type: 'fill', paint: { 'fill-color': hex(PAVING_WORN), 'fill-opacity': fadeIn(0.55) } });
  add('dirt', { type: 'fill', paint: { 'fill-color': hex(DIRT), 'fill-opacity': fadeIn(0.45) } });
  add('shadows', [
    { type: 'fill', paint: { 'fill-color': hex(SHADOW_TINT), 'fill-opacity': fadeIn(0.24), 'fill-antialias': false } },
    { type: 'line', paint: { 'line-color': hex(SHADOW_TINT), 'line-opacity': fadeIn(0.18), 'line-width': 2, 'line-blur': 2 } },
  ]);
  // The 2D town plan: block outlines in ink with a plaster wash, as on a drawn city plan. It is what the
  // class sees from zoom 13, and the 3D houses rise out of it from 14.3 (map-landmarks.js), so it fades
  // as they stand up.
  if (!map.getSource('m0-lots')) {
    map.addSource('m0-lots', { type: 'geojson', data: { type: 'FeatureCollection', features: (data.lots ?? []).map((l) => ({
      type: 'Feature', properties: { id: l.id }, geometry: { type: 'Polygon', coordinates: [[...l.polygon, l.polygon[0]]] },
    })) } });
  }
  const planFade = (o) => ['interpolate', ['linear'], ['zoom'], 12.8, 0, 13.6, o, 15.2, o, 16.2, 0];
  map.addLayer({ id: 'm0-lots-fill', source: 'm0-lots', type: 'fill', minzoom: 12.8, maxzoom: 16.5,
    paint: { 'fill-color': ROOF[0], 'fill-opacity': planFade(0.55), 'fill-antialias': false } }, before);
  map.addLayer({ id: 'm0-lots-ink', source: 'm0-lots', type: 'line', minzoom: 12.8, maxzoom: 16.5,
    paint: { 'line-color': INK, 'line-opacity': planFade(0.7), 'line-width': ['interpolate', ['linear'], ['zoom'], 13, 0.4, 15, 0.9] } }, before);
  ids.push('m0-lots-fill', 'm0-lots-ink');
  if (data.street) {
    map.addLayer({ id: 'm0-street-ink', source: 'm0-street', type: 'line', minzoom: 12.8,
      paint: { 'line-color': INK, 'line-opacity': ['interpolate', ['linear'], ['zoom'], 12.8, 0, 13.6, 0.6, 16, 0.35], 'line-width': ['interpolate', ['linear'], ['zoom'], 13, 0.5, 17, 1.2] } }, before);
    ids.push('m0-street-ink');
  }

  // The reference picture (old plan, drawing) at its real position, under everything of the plan.
  let gone = false;
  if (opts.show && opts.referenceUrl) {
    fetch(opts.referenceUrl).then((r) => (r.ok ? r.json() : null)).then((ref) => {
      if (gone || !ref?.image || ref.corners?.length !== 4 || map.getSource('m0-reference')) return;
      map.addSource('m0-reference', { type: 'image', url: ref.image, coordinates: ref.corners });
      const first = ['m0-gardens-fill', 'm0-street-fill', 'm0-lots-fill'].find((id) => map.getLayer(id)) ?? before;
      map.addLayer({ id: 'm0-reference-raster', source: 'm0-reference', type: 'raster', paint: { 'raster-opacity': 0.6, 'raster-fade-duration': 0 } }, first);
      ids.push('m0-reference-raster');
    }).catch(() => { /* no reference for this city: fine */ });
  }

  return () => {
    gone = true;
    for (const id of ids) if (map.getLayer(id)) map.removeLayer(id);
    for (const k of ['lots', 'paper', 'street', 'gardens', 'squares', 'worn', 'dirt', 'shadows', 'reference']) if (map.getSource(`m0-${k}`)) map.removeSource(`m0-${k}`);
  };
}
