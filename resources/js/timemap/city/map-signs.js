/** The chart's signs, peaks and tufts of wood: they fade between these zooms on the way down into a town. */
export const SIGNS_FROM = 13.4, SIGNS_TO = 14.2;
const SIGNS = ['mountains', 'forests', 'chart-ridges', 'chart-tufts'];

/** An icon's opacity by zoom that ends at SIGNS_TO; null where it is none we can carry on. */
export function fadedOut(opacity = 1) {
  if (typeof opacity === 'number') return ['interpolate', ['linear'], ['zoom'], SIGNS_FROM, opacity, SIGNS_TO, 0];
  if (!Array.isArray(opacity) || opacity[0] !== 'interpolate' || opacity[2]?.[0] !== 'zoom' || opacity.length < 5) return null;
  const stops = [];
  for (let i = 3; i < opacity.length && opacity[i] < SIGNS_FROM; i += 2) stops.push(opacity[i], opacity[i + 1]);
  return stops.length ? [...opacity.slice(0, 3), ...stops, SIGNS_FROM, stops.at(-1), SIGNS_TO, 0] : null;
}

/**
 * Give the signs their end, once each (they arrive late, so this is asked again now and then).
 *
 * By zoom, not by hiding them on arrival: with hills the map paints its flat layers into pictures of 1024 x 1024 for each piece of
 * ground, and hiding them on landing changed the set of layers and painted all of those once more.
 */
export function endSigns(map) {
  for (const id of SIGNS) {
    try {
      const layer = map.getLayer(id);
      if (!layer || (layer.maxzoom ?? 24) <= SIGNS_TO) continue;
      const out = fadedOut(map.getPaintProperty(id, 'icon-opacity') ?? 1);
      if (out) map.setPaintProperty(id, 'icon-opacity', out);
      map.setLayerZoomRange(id, layer.minzoom ?? 0, SIGNS_TO);
    } catch (_) { /* the style is being replaced */ }
  }
}

/** What MapLibre paints into those pictures (its LAYERS_TO_TEXTURES); any other kind of layer it draws by itself. */
const FLAT = new Set(['background', 'fill', 'line', 'raster', 'hillshade', 'color-relief']);

/**
 * While the hills are on, no other layer may lie between the flat ones: each parts them into one more set of pictures of 1024 x 1024 for
 * every piece of ground. With the chart's signs and the hand-drawn border between them there were two to four sets, 120 pictures in one frame as Rome's
 * hills came in (a stop of a quarter second), and some 500 MB more on a flight between two towns (Mac, checks 66 and 67). So those layers
 * lie above the last flat one while the hills are on, in their own order, and go back to their places when the hills go.
 * @returns {{gather: () => void, back: () => void}} gather may be asked every frame: it looks only when a layer came or went
 */
export function groundInOne(map) {
  const homes = new Map();   // id -> the layer it lay under, in the order they were taken up
  let known = -1;
  const orderOf = () => map.getLayersOrder?.() ?? [];
  return {
    gather() {
      const order = orderOf();
      if (order.length === known) return;
      known = order.length;
      const last = order.findLastIndex((id) => FLAT.has(map.getLayer(id)?.type));
      const between = order.slice(0, Math.max(0, last)).filter((id) => !FLAT.has(map.getLayer(id)?.type));
      for (const id of between) {
        if (!homes.has(id)) homes.set(id, order[order.indexOf(id) + 1]);
        map.moveLayer(id, order[last + 1]);
      }
    },
    back() {
      known = -1;
      for (const [id, above] of [...homes].reverse()) if (map.getLayer(id) && map.getLayer(above)) map.moveLayer(id, above);
      homes.clear();
    },
  };
}
