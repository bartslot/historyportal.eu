/**
 * The first flight into a town still stopped for a third of a second at zoom 10: there the map's own layers come on that draw
 * in a way nothing on the resting map does (the tufts, the hill shade, the ground), and MapLibre links a shader for each in the
 * frame that first needs it. So while the map stands still one layer of each kind is drawn, one at a time, under everything
 * and nearly clear. MapLibre has a shader for every set of properties that comes from the data instead of the style, so the
 * kinds below differ in just that.
 */
const SHAPES = 'warm-shapes', SHADE = 'warm-shade', LAYER = 'warm-layer';
const CLEAR = 0.004;    // MapLibre skips a layer of opacity 0
const MOST_MS = 8000;

const fill = (paint) => ({ type: 'fill', source: SHAPES, filter: ['==', ['geometry-type'], 'Polygon'], paint: { 'fill-opacity': CLEAR, ...paint } });
const line = (paint) => ({ type: 'line', source: SHAPES, filter: ['==', ['geometry-type'], 'LineString'], paint: { 'line-opacity': CLEAR, 'line-width': 1, ...paint } });

/** @param {string|undefined} icon a picture the map has, for the layer of icons */
export const kinds = (icon) => [
  ...(icon ? [{ type: 'symbol', source: SHAPES, filter: ['==', ['geometry-type'], 'Point'], layout: { 'icon-image': icon, 'icon-allow-overlap': true }, paint: { 'icon-opacity': CLEAR } }] : []),
  fill({ 'fill-color': '#fff', 'fill-outline-color': '#fff' }),
  line({ 'line-color': '#fff' }),
  line({ 'line-color': '#fff', 'line-dasharray': [3, 2] }),
  fill({ 'fill-color': ['get', 'c'] }),
  line({ 'line-color': ['get', 'c'] }),
  fill({ 'fill-color': '#fff', 'fill-antialias': false, 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 0, ['*', CLEAR, ['get', 'o']], 22, ['*', CLEAR, ['get', 'o']]] }),
  // last: its tile is the slowest to come
  { type: 'hillshade', source: SHADE, paint: { 'hillshade-exaggeration': 0.01, 'hillshade-illumination-direction': 315 } },
];

/** A square, a line and a point round the map's middle. */
function shapes({ lng, lat }) {
  const d = 0.5, f = (type, coordinates) => ({ type: 'Feature', properties: { c: '#ffffff', o: 1 }, geometry: { type, coordinates } });
  return { type: 'FeatureCollection', features: [
    f('Polygon', [[[lng - d, lat - d], [lng + d, lat - d], [lng + d, lat + d], [lng - d, lat + d], [lng - d, lat - d]]]),
    f('LineString', [[lng - d, lat], [lng + d, lat]]), f('Point', [lng, lat])] };
}

/**
 * @param {maplibregl.Map} map standing still
 * @param {string} flat address of a tile of sea level, for the hill shade
 * @param {() => void} between called when each has been drawn once; then each is drawn once more (with the hills on, and off)
 * @param {() => void} done called once, when all have been drawn, or could not be; not after stop
 * @returns {() => void} stop: leaves nothing behind on the map
 */
export function warmLayers(map, flat, between, done) {
  const all = kinds(map.listImages().find((n) => n.startsWith('chart-tuft-'))), todo = [...all, between, ...all];
  let at = null, frames = 0, timer = null, over = false;
  const clear = () => { if (map.getLayer(LAYER)) map.removeLayer(LAYER); };
  const stop = () => {
    if (over) return;
    over = true;
    clearTimeout(timer);
    map.off('render', drawn);
    try { clear(); for (const s of [SHAPES, SHADE]) if (map.getSource(s)) map.removeSource(s); } catch (_) { /* the map is going */ }
  };
  const end = () => { if (!over) { stop(); done(); } };
  const next = () => {
    try {
      clear();
      at = todo.shift();
      if (at === between) { between(); at = todo.shift(); }
      if (!at) { end(); return; }
      frames = 0;
      map.addLayer({ id: LAYER, ...at }, map.getLayersOrder()[0]);
      map.triggerRepaint();
    } catch (_) { end(); }
  };
  function drawn() {
    if (map.isSourceLoaded(at.source) && ++frames > 1) next(); else map.triggerRepaint();
  }
  try {
    map.addSource(SHAPES, { type: 'geojson', data: shapes(map.getCenter()) });
    map.addSource(SHADE, { type: 'raster-dem', tiles: [flat], encoding: 'terrarium', tileSize: 256, maxzoom: 0 });
  } catch (_) { /* next finds no source and ends it */ }
  timer = setTimeout(end, MOST_MS);
  map.on('render', drawn);
  next();
  return stop;
}
