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
 * ground, and a layer of signs between them parts those into one more set each. With both on there were three sets, 100 to 120 pictures
 * in one frame as Rome's hills came in, and the graphics chip held everything up for a quarter second (Mac, check 66); and hiding them
 * on landing painted all of them once more.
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
