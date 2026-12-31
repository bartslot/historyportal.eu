import { addGroundSource, groundLayer, holdPattern, slabPattern, wavePattern } from './ground-style.js';
import { styleOf } from './styles.js';
import { HILLS_PROTOCOL } from '../../map-detail-coast.js';

// The ground of a town on the lesson map: its hills, its water, and what its streets put on it (map-landmarks.js). Only
// the town the class is near has its sources and layers on the map. With thirteen towns' worth of them always there
// (90 sources, 81 layers active in a street of Rome) every frame of every town paid for all the others.

/** From this zoom a city's hills rise and its rivers show. */
export const CITY_ZOOM = 10;
/** Its ground is put on the map this much zoom before its first layer shows (CITY_ZOOM - 1). */
export const ARRIVE_ZOOM = CITY_ZOOM - 1.5;
/** The coarsest tiles in a town's file of hills (scripts/city/terrain.py): one covers all there is to see. */
const HILLS_FROM = 6;
const WATER = '#6babbc';             // CHART.detailWaterColor: the close-up coast's water
const LAND = '#f1e6cd';              // the chart's painted land, for a shore that has since moved (cities/*.py land)
const INK = '#4e3a2a';               // CHART.inkColor (map-chart.js)

export const cityIds = (c) => ({ dem: `city-dem-${c.id}`, water: `city-water-${c.id}`, ships: `city-ships-${c.id}` });

/** Is the view near this town: close enough in, and within a screen's width of it. */
export function cityIsNear(c, { lng, lat, zoom, px = 1280 }) {
  if (zoom < ARRIVE_ZOOM) return false;
  const reach = ((360 / 512) * px) / 2 ** zoom;
  return lng >= c.bbox[0] - reach && lng <= c.bbox[2] + reach && lat >= c.bbox[1] - reach && lat <= c.bbox[3] + reach;
}

/**
 * The towns whose ground belongs on the map: those near, and else the ones that were there last. Zooming out over a town
 * and in again finds it still there; it goes when another town is near, or when its years are over.
 * @param {string[]} there ids on the map now
 */
export function citiesToKeep(cities, there, view, stands, ahead = null) {
  const wanted = cities.filter((c) => stands(c) && (c.id === ahead || cityIsNear(c, view))).map((c) => c.id);
  return wanted.length ? wanted : there.filter((id) => cities.some((c) => c.id === id && stands(c)));
}

const WAVES = (on) => ['interpolate', ['linear'], ['zoom'], 15.5, 0, 17, Number(on)];
/** Which way the waves of the map's own water lie: across a view to the east or west (true) or to the north or south. was: how they lie now; they turn only well past the diagonal. */
export const wavesAcross = (bearing, was) => { const s = Math.abs(Math.sin((bearing * Math.PI) / 180)); return was === true ? s > 0.57 : was === false ? s > 0.82 : s > 0.7071; };
const lying = new WeakMap();   // map -> {water id: across}
/** After a turn the open sea's waves lie level again, like the strokes along the shore (shore-mesh.js lookTurner); the one laying pales as the other comes. */
export function turnWaves(map, c, bearing) {
  const { water } = cityIds(c), all = lying.get(map), was = all?.[water];
  if (was === undefined || !map.getLayer(`${water}-waves-up`)) return;
  const across = wavesAcross(bearing, was);
  if (across === was) return;
  all[water] = across;
  // With hills on, MapLibre keeps a finished picture of each piece of ground and does not see that an opacity changed (Mac,
  // check 69: the waves lay the old way, or both ways): so in a few steps, the pictures made anew at each.
  const step = (k) => {
    if (all[water] !== across || !map.getLayer(`${water}-waves-up`)) return;
    for (const up of [false, true]) map.setPaintProperty(`${water}-waves${up ? '-up' : ''}`, 'fill-opacity', WAVES(up === across ? k / WAVE_STEPS : 1 - k / WAVE_STEPS));
    map.terrain?.tileManager?.releaseAllRTT?.();
    map.triggerRepaint?.();
    if (k < WAVE_STEPS) setTimeout(step, 160, k + 1);
  };
  step(1);
}
const WAVE_STEPS = 4;

/** Put a town's hills and water on the map (Water as the close-up coast paints it, hills as a watercolour hillshade). */
export function addCityPack(map, c, beforeId) {
  const { dem, water } = cityIds(c), waterColour = styleOf(c.id)?.water ?? WATER;
  const before = beforeId && map.getLayer(beforeId) ? beforeId : undefined;
  try {
    if (c.terrain && !map.getSource(dem)) {
      map.addSource(dem, {
        // `tiles`, not `url`: the file's own bounds are the town's, and beyond them MapLibre would ask for nothing, not even the coarse tiles
        type: 'raster-dem', tiles: [`${HILLS_PROTOCOL}://${location.origin}${c.terrain}/{z}/{x}/{y}`], encoding: 'terrarium',
        tileSize: 256, minzoom: HILLS_FROM, maxzoom: c.terrain_maxzoom || 12, attribution: c.attribution || '',
      });
      // The shade reads its own copy: MapLibre draws a hillshade and the terrain best from separate sources.
      map.addSource(`${dem}-shade`, {
        type: 'raster-dem', url: `pmtiles://${location.origin}${c.terrain}`, encoding: 'terrarium',
        tileSize: 256, maxzoom: c.terrain_maxzoom || 12,
      });
      map.addLayer({
        id: `${dem}-shade`, type: 'hillshade', source: `${dem}-shade`, minzoom: CITY_ZOOM + 1,
        paint: {
          'hillshade-shadow-color': 'rgba(78, 58, 42, 0.55)',      // the chart's sepia ink, thinned
          'hillshade-highlight-color': 'rgba(246, 241, 228, 0.45)', // paper
          'hillshade-accent-color': 'rgba(78, 58, 42, 0.25)',
          // from where its ground fills the view (Rome's, the widest, is 42 km): sooner the ground's own straight edge showed (Mac, check 67)
          'hillshade-exaggeration': ['interpolate', ['linear'], ['zoom'], CITY_ZOOM + 1.2, 0, CITY_ZOOM + 2.5, 0.5],
          'hillshade-illumination-direction': 315,
        },
      }, before);
    }
    if (c.water && !map.getSource(water)) {
      addGroundSource(map, water, { type: 'geojson', data: `${location.origin}${c.water}` });
      // the coast of the town's own year where it is not today's: its land first, its water over it
      map.addLayer(groundLayer({
        id: `${water}-land`, type: 'fill', source: water, minzoom: CITY_ZOOM - 1, filter: ['==', ['get', 'kind'], 'land'],
        paint: { 'fill-color': LAND, 'fill-antialias': false, 'fill-opacity': ['interpolate', ['linear'], ['zoom'], CITY_ZOOM - 1, 0, CITY_ZOOM + 1, 1] },
      }), before);
      // a town paved from wall to quay (styles.js ground.paved): its stones on all of its land, close up
      const G = styleOf(c.id)?.ground;
      if (G?.paved) {
        if (!map.hasImage('city-paved')) map.addImage('city-paved', slabPattern(512, G.paving, G.rows), { pixelRatio: 2 });
        map.addLayer(groundLayer({
          id: `${water}-paved`, type: 'fill', source: water, minzoom: 16.4, filter: ['==', ['get', 'kind'], 'land'],
          paint: { 'fill-pattern': 'city-paved', 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 16.4, 0, 17.4, 1] },
        }), before);
        holdPattern(map, `${water}-paved`);
      }
      map.addLayer(groundLayer({
        id: `${water}-area`, type: 'fill', source: water, minzoom: CITY_ZOOM - 1, filter: ['==', ['get', 'kind'], 'area'],
        paint: { 'fill-color': waterColour, 'fill-opacity': ['interpolate', ['linear'], ['zoom'], CITY_ZOOM - 1, 0, CITY_ZOOM, 1] },
      }), before);
      // the pen's waves on it, close up, where the town has a water of its own (styles.js)
      if (styleOf(c.id)?.water) {
        const across = wavesAcross(c.view?.bearing ?? 0, null);
        for (const up of [false, true]) {
          const image = up ? 'city-waves-up' : 'city-waves', id = `${water}-waves${up ? '-up' : ''}`;
          if (!map.hasImage(image)) map.addImage(image, wavePattern(512, up), { pixelRatio: 2 });
          map.addLayer(groundLayer({
            id, type: 'fill', source: water, minzoom: 15.5, filter: ['==', ['get', 'kind'], 'area'],
            paint: { 'fill-pattern': image, 'fill-opacity': WAVES(up === across), 'fill-opacity-transition': { duration: 0, delay: 0 } },
          }), before);
          holdPattern(map, id);
        }
        lying.set(map, { ...lying.get(map), [water]: across });
      }
      // the shade of the banks and quays on the water: two soft bands inside its edge, the inner one darker. Along
      // the shore lines (the water lies on their right), not round the area: that drew the edge of the town's box as a line in the open sea (check 70)
      if (styleOf(c.id)?.water) for (const [k, m, o] of [['deep', 1.6, 0.3], ['shade', 5, 0.16]]) {
        const W = (q) => ['interpolate', ['exponential', 2], ['zoom'], 15, q * 0.3, 20, q * 9.6];
        map.addLayer(groundLayer({
          id: `${water}-${k}`, type: 'line', source: water, minzoom: 15, filter: ['==', ['get', 'kind'], 'shore'],
          paint: { 'line-color': '#3f6f78', 'line-opacity': ['interpolate', ['linear'], ['zoom'], 15, 0, 16.5, o], 'line-width': W(m), 'line-offset': W(m / 2), 'line-blur': W(m * 0.45) },
        }), before);
      }
      map.addLayer({
        id: `${water}-river`, type: 'line', source: water, minzoom: CITY_ZOOM - 1, filter: ['==', ['get', 'kind'], 'river'],
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: {
          'line-color': waterColour,
          // A river line where OSM has no bank polygon, about the Tiber's width (~100 m) close up.
          'line-width': ['interpolate', ['exponential', 2], ['zoom'], CITY_ZOOM - 1, 1, 14, 8, 17, 60],
          'line-opacity': ['interpolate', ['linear'], ['zoom'], CITY_ZOOM - 1, 0, CITY_ZOOM, 1],
        },
      }, before);
      map.addLayer({
        id: `${water}-ink`, type: 'line', source: water, minzoom: CITY_ZOOM, filter: ['any', ['==', ['get', 'kind'], 'shore'], ['all', ['==', ['get', 'kind'], 'area'], ['!', ['has', 'noink']]]],
        paint: { 'line-color': INK, 'line-width': 0.8, 'line-opacity': 0.6 },
      }, before);
    }
  } catch (e) { console.warn('[map-landmarks] city pack left out', c.id, e); }
}

/** The makers of a town's ships, named where they lie (CC BY): a source that carries the line. */
export function addShipCredit(map, c, line) {
  const id = cityIds(c).ships;
  if (!line || map.getSource(id)) return;
  map.addSource(id, { type: 'geojson', attribution: line, data: { type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: c.ships[0].at } } });
  map.addLayer({ id, type: 'circle', source: id, minzoom: 14.2, paint: { 'circle-opacity': 0, 'circle-stroke-opacity': 0, 'circle-radius': 1 } });
}

// The map's own sea and land past the edge of a town's box, close up in the town's colours: Venice's lagoon changed colour
// along a straight line, with olive shoals behind it (Mac, checks 68 and 69). From zoom 13.5; further out the chart keeps its own.
// It follows the town in view, not the last one laid: Florence, laid and lifted on the way in, took Venice's colours with it (check 70).
const tinted = new WeakMap();   // map -> {by: town, was: {layer: [property, its own value]}, done: layers coloured}
export function tintRound(map, c) {
  const S = c && styleOf(c.id), t = tinted.get(map) ?? { by: null, was: {}, done: 0 };
  const here = [['detail-sea', 'fill-color'], ['detail-water', 'fill-color'], ['detail-land-wash', 'raster-opacity']].filter(([id]) => map.getLayer(id));
  const by = S?.water ? c.id : null;
  if (t.by === by && (!by || t.done === here.length)) return;
  for (const [id, prop] of here) {
    const own = (t.was[id] ??= [prop, map.getPaintProperty(id, prop)])[1];
    let v = own;
    if (by && prop === 'fill-color') v = ['interpolate', ['linear'], ['zoom'], 12.5, own, 13.5, S.water];
    else if (by && Array.isArray(own) && own[0] === 'interpolate') v = [...own, 12.5, own.at(-1), 13.5, own.at(-1) * 0.25];
    map.setPaintProperty(id, prop, v);
  }
  tinted.set(map, { by, was: t.was, done: here.length });
  map.terrain?.tileManager?.releaseAllRTT?.();   // (the ground's kept pictures do not see a colour change: turnWaves)
}

/** Take a town's hills, water and ship credit off the map again. The map must not stand on its hills any more. */
export function removeCityPack(map, c) {
  const { dem, water, ships } = cityIds(c);
  for (const id of [`${dem}-shade`, ...['land', 'paved', 'area', 'waves', 'waves-up', 'deep', 'shade', 'river', 'ink'].map((k) => `${water}-${k}`), ships]) if (map.getLayer(id)) map.removeLayer(id);
  for (const id of [dem, `${dem}-shade`, water, ships]) if (map.getSource(id)) map.removeSource(id);
}
