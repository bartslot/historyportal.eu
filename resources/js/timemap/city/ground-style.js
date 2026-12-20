// The M0 street's ground, drawn by MapLibre so it drapes on the hills for free: paving, a worn band
// down the middle, earth along the wall feet, then the painted shadows (one sun, baked offline).
import { PAPER, GARDEN, YARD, PAVING, PAVING_WORN, DIRT, SHADOW_TINT, INK, PLASTER, ROOF } from './palette.js';

const hex = (c) => (typeof c === 'string' ? c : `#${c.getHexString()}`);
const rgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

/**
 * The street paving as a tile that repeats: polygonal basalt blocks, pale grey-brown, their joints in ink
 * (the look target's street). Cells of a jittered grid that wraps round, so the tile has no seam.
 * @param {number} [size] pixels each way @param {number} [cells] stones each way
 * @returns {{width:number, height:number, data:Uint8Array}} RGBA, opaque
 */
export function pavingPattern(size = 512, cells = 20) {   // step 8: 20 stones a tile (was 28): the target's big irregular blocks
  let s = 20261220;
  const rand = () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; };
  const step = size / cells;
  const px = new Float32Array(cells * cells), py = new Float32Array(cells * cells), tone = new Float32Array(cells * cells), warm = new Float32Array(cells * cells);
  for (let j = 0; j < cells; j++) for (let i = 0; i < cells; i++) {
    const k = j * cells + i;
    px[k] = (i + 0.5 + (rand() - 0.5) * 0.9) * step;      // step 8: more irregular
    py[k] = (j + 0.5 + (rand() - 0.5) * 0.9) * step;
    tone[k] = 0.94 + rand() * 0.06;
    warm[k] = rand();
  }
  const stone = rgb(PAVING), ink = rgb(INK);
  // step 8: each stone is drawn lit on its north-west rim and darker on its south-east one (the sun's side, palette SUN),
  // a warm grey that varies stone to stone, the joint a fine pen line
  const sx0 = Math.SQRT1_2, sy0 = Math.SQRT1_2;   // towards the shadow side, in the tile's x east, y south
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const ci = Math.floor(x / step), cj = Math.floor(y / step);
    let d1 = 1e9, d2 = 1e9, best = 0, bx = 0, by = 0;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      const i = (ci + di + cells) % cells, j = (cj + dj + cells) % cells, k = j * cells + i;
      const sx = px[k] + (ci + di - i) * step, sy = py[k] + (cj + dj - j) * step;
      const d = Math.hypot(x + 0.5 - sx, y + 0.5 - sy);
      if (d < d1) { d2 = d1; d1 = d; best = k; bx = sx; by = sy; } else if (d < d2) d2 = d;
    }
    const edge = (d2 - d1) * 0.5;                              // about the distance to the joint, in pixels
    const joint = Math.max(0, 1 - edge / 0.95) * 0.55;         // the pen
    const rimK = Math.max(0, 1 - edge / 5.0);
    const toward = ((x + 0.5 - bx) * sx0 + (y + 0.5 - by) * sy0) / (d1 || 1);   // -1 on the lit rim, +1 on the shadow rim
    const rim = rimK * (toward > 0 ? -0.1 * toward : -0.04 * toward);
    const t = tone[best] * (1 + rim);
    const w = warm[best] < 0.45 ? [1.0, 0.975, 0.935] : warm[best] > 0.85 ? [0.965, 0.965, 0.96] : [0.995, 0.985, 0.965];   // warm, grey, between
    const o = (y * size + x) * 4;
    for (let c = 0; c < 3; c++) data[o + c] = Math.max(0, Math.min(255, Math.round(stone[c] * t * w[c] * (1 - joint) + ink[c] * joint)));
    data[o + 3] = 255;
  }
  return { width: size, height: size, data };
}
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
  // the block interiors no house took (step 6): trodden yards, the bigger ones kitchen gardens
  add('yards', { type: 'fill', paint: { 'fill-color': YARD, 'fill-opacity': fadeIn(0.85), 'fill-antialias': false } });
  add('yard_gardens', { type: 'fill', paint: { 'fill-color': GARDEN, 'fill-opacity': fadeIn(0.6), 'fill-antialias': false } });
  add('street', { type: 'fill', paint: { 'fill-color': hex(PAVING), 'fill-opacity': fadeIn(0.96) } });
  add('gardens', { type: 'fill', paint: { 'fill-color': GARDEN, 'fill-opacity': fadeIn(0.7) } });
  add('squares', [
    { type: 'fill', paint: { 'fill-color': hex(PAVING), 'fill-opacity': fadeIn(0.96) } },
    { type: 'line', paint: { 'line-color': INK, 'line-opacity': fadeIn(0.3), 'line-width': ['interpolate', ['linear'], ['zoom'], 13, 0.4, 17, 1] } },
  ]);
  add('worn', { type: 'fill', paint: { 'fill-color': hex(PAVING_WORN), 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 12.8, 0, 13.6, 0.55, 16.6, 0.55, 17.4, 0] } });
  if (!data.sidewalk) add('dirt', { type: 'fill', paint: { 'fill-color': hex(DIRT), 'fill-opacity': fadeIn(0.45) } });
  // Close in, the paving shows its stones (one repeating tile), the footways their long kerb stones.
  try {
    if (!map.hasImage('m0-paving')) map.addImage('m0-paving', pavingPattern(), { pixelRatio: 2 });
    const stones = ['interpolate', ['linear'], ['zoom'], 16.4, 0, 17.4, 1];
    for (const key of ['street', 'squares']) {
      if (!map.getSource(`m0-${key}`)) continue;
      map.addLayer({ id: `m0-${key}-stones`, source: `m0-${key}`, type: 'fill', minzoom: 16.4, paint: { 'fill-pattern': 'm0-paving', 'fill-opacity': stones } }, before);
      ids.push(`m0-${key}-stones`);
    }
  } catch (_) { /* no pattern: the plain paving stays */ }
  add('sidewalk', [
    { type: 'fill', minzoom: 15, paint: { 'fill-color': hex(PAVING_WORN), 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 15, 0, 16.5, 1] } },
  ]);
  add('carriageway', [
    { type: 'line', minzoom: 15, paint: { 'line-color': INK, 'line-opacity': ['interpolate', ['linear'], ['zoom'], 15, 0, 17, 0.5, 19, 0.75],
      'line-width': ['interpolate', ['linear'], ['zoom'], 16, 0.5, 19, 1.6, 20.5, 2.6] } },
  ]);
  // The kerb's long stones: strokes across the footway, a dashed line as wide as the footway (1 m, in
  // metres at every zoom) laid along the outside of the carriageway.
  // A plan with a `kerb` line (step 7: the kerb's middle, only where a footway is) carries the joints on it; an older
  // one lays them along the carriageway's outline, which also ran across lane mouths onto bare ground.
  const kerbSrc = data.kerb?.coordinates?.length ? 'm0-kerb' : 'm0-carriageway';
  if (kerbSrc === 'm0-kerb' && !map.getSource('m0-kerb')) map.addSource('m0-kerb', { type: 'geojson', data: feature(data.kerb) });
  if (map.getSource(kerbSrc)) {
    const metres = (m) => ['interpolate', ['exponential', 2], ['zoom'], 15, m * 0.5624, 22, m * 72];
    map.addLayer({ id: 'm0-kerb-joints', source: kerbSrc, type: 'line', minzoom: 17.5, layout: { 'line-cap': 'butt' }, paint: {
      'line-color': INK, 'line-opacity': ['interpolate', ['linear'], ['zoom'], 17.5, 0, 18.5, 0.6],
      'line-width': metres(0.95), ...(kerbSrc === 'm0-kerb' ? {} : { 'line-offset': metres(-0.5) }), 'line-dasharray': [0.12, 1.6] } }, before);
    ids.push('m0-kerb-joints');
  }
  add('shadows', [
    { type: 'fill', paint: { 'fill-color': hex(SHADOW_TINT), 'fill-opacity': fadeIn(0.38), 'fill-antialias': false } },
    { type: 'line', paint: { 'line-color': hex(SHADOW_TINT), 'line-opacity': fadeIn(0.26), 'line-width': 2, 'line-blur': 2 } },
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
    for (const k of ['lots', 'paper', 'street', 'yards', 'yard_gardens', 'gardens', 'squares', 'worn', 'dirt', 'sidewalk', 'carriageway', 'kerb', 'shadows', 'reference']) if (map.getSource(`m0-${k}`)) map.removeSource(`m0-${k}`);
  };
}
