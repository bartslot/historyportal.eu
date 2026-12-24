/**
 * map-chart.js — the lesson map's one ground: a hand-painted watercolour sea chart.
 *
 * Bart, 2026-10-18, pointing at a painted chart of Australia, Tasmania and New Zealand: "when do we
 * see better map styles?" / "like this" / "but without the ships". And 2026-10-24: "1 style of map,
 * map is just map, you can add media". So every lesson map and voyage sails on this, and nothing
 * else: no satellite photo, no 3D relief, no sun, no clouds, no day and night.
 *
 * What it is made of, and why (plan + six scored rounds: Memory/historyportal/topics/chart-style):
 *
 *   sea     one calm painted turquoise, never blotched: "please don't trouble the water with all
 *           these splashes of watercolour"
 *   glaze   pale against every coast and deeper with distance from land, the way the reference is
 *           painted (real bathymetry read as hard patches). Raster tiles baked by
 *           scripts/build-chart-data.py: one thin glaze per distance band, the first stronger so the
 *           shallows read as a band with a soft wet edge.
 *   land    painted cream with faint ochre drift, a warm pooled edge just inside the coast
 *   coast   one ink line, and a dashed line a fixed few pixels offshore (constant at every zoom)
 *   ridges  ChatGPT-drawn History Lines ridges: never overlapping, never near the shore (each one's
 *           size is capped by its own distance to the coast), absent zoomed out ("they never really
 *           work zoomed out that much")
 *   tufts   olive foothills around the ranges, never on a ridge
 *   waves   ink strokes on open water, thinned by rank so the density on screen holds
 *   paper   a faint multiplied grain over everything
 *
 * Every number lives in CHART and is owned by the dev tuner (Test tools → Settings → Map → Chart):
 * applyChartPaint is the only writer of these paint properties, and it reads the live config.
 */

/** Painted assets and baked tiles, all under public/map-chart. */
import CHART_DATA_VERSION from './map-chart-version.json'
import GLYPHS from './map-chart-glyphs.json'

export const CHART_BASE = '/map-chart'
export const RIDGE_GLYPHS = 12
/** Rounded olive hills for the middle ranges (build-chart-data.py HILL_TIERS): a peak's `i` names its set. */
export const HILL_GLYPHS = 12
export const TUFT_GLYPHS = 16
export const WAVE_GLYPHS = 4

/** The look. Defaults are what shipped; the tuner edits a copy, never this object. */
export const CHART = Object.freeze({
  seaColor: '#bfe6e2',         // shows only where a texture has not arrived yet
  glazeOpacity: 1,             // multiplier over the baked depth glaze
  landEdgeColor: '#ead0a0',
  landEdgeOpacity: 0.3,
  inkColor: '#4e3a2a',         // the lab's dark sepia, a shade warmer; continent views draw it thin (see coastWidth)
  coastWidth: 1.9,             // px at z5; scales with zoom
  dashOffset: 6,               // px at z5; positive = right of travel = the sea (coast rings run land-on-the-left)
  dashOpacity: 0.9,
  ridgeMinZoom: 3.6,
  ridgeScale: 1.4,             // glyph size, x GEO_SIZE_Z4 at z4, doubling per zoom, before the distance-to-coast cap
  ridgeWash: 0.8,              // ridge opacity: the ink stays, a touch quieter
  tuftOpacity: 0.55,
  // Off (Bart 2026-11-21: "please remove these wavy lines"): the sea reads as water without them. The tuner can bring them back.
  waveOpacity: 0,
  waveScale: 1.5,
  seaWash: 0.85,               // was 0.6: the wash now carries the sea's depth colours (Bart 11-11, aquarel water); painted sea washes over the base sea (Bart 10-26: "lots of watercolour textures")
  seaGrain: 0.14,              // the paint's granulation over the water, at screen scale (the baked glaze is too soft for it)
  shoreBleed: 0.7,            // pigment pooled along the shore, water side
  landWash: 0.85,              // painted land washes over the base land
  paperOpacity: 0.35,          // the paper's grain over everything (0.06 was invisible)
  riverColor: '#5f9fb3',       // Bart 11-11 "make the rivers more pronounced": a deeper watercolour blue (was #8cc3cc)
  riverOpacity: 0.85,          // was 0.55
  riverWidth: 1.6,             // px of a major river at z4 (was 1.4, minor ones 0.4); grows with zoom
  detailWaterColor: '#6babbc', // close-ups: the sea where the chart's smoothed land had covered it (the shallows, sampled at z8-11)
})

// A glyph's half-width is ~45 css px at size 1. At z4 near 40°S that is 337 km; its tapered foothills
// let the box overhang ~1.7x, so the cap is fit / 200 km at z4, and every km figure halves per zoom.
const CAP_KM_Z4 = 200
const DASH_MIN_KM2 = 1200
const kmAt = (km, z) => km * 2 ** (4 - z)

/** Sources the chart needs on top of the lesson map's own land tiles and coastline. */
export function chartSources (origin = '') {
  const raster = (name) => ({ type: 'raster', tiles: [`${origin}${CHART_BASE}/${name}/{z}/{x}/{y}.webp${CHART_DATA_VERSION[name] ? `?v=${CHART_DATA_VERSION[name]}` : ''}`], tileSize: 256, maxzoom: 4 })
  // ?v=: the build's own content hash (scripts/build-chart-data.py), so a month-long cache never serves old peaks
  const tiles = (name) => ({ type: 'vector', tiles: [`${origin}${CHART_BASE}/${name}/{z}/{x}/{y}.pbf?v=${CHART_DATA_VERSION[name] ?? ''}`], minzoom: name === 'waves' ? 0 : 3, maxzoom: 5 })
  return {
    // Land, lakes and coast come from ONE set of drawn rings (scripts/build-chart-data.py), so the fill
    // and the ink always agree, and an islet leaves the map whole (fill and outline) as you zoom out.
    'chart-land': { type: 'geojson', data: `${origin}${CHART_BASE}/land.geojson`, tolerance: GEOJSON_TOLERANCE },
    'chart-lakes': { type: 'geojson', data: `${origin}${CHART_BASE}/lakes.geojson`, tolerance: GEOJSON_TOLERANCE },
    // One rectangle over the whole world, to lay a pattern over the water (the land fill covers it).
    'chart-world': { type: 'geojson', data: { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [[[-540, -85], [540, -85], [540, 85], [-540, 85], [-540, -85]]] } } },
    'chart-wash-sea': raster('wash-sea'),
    'chart-bleed': raster('bleed'),
    'chart-wash-land': raster('wash-land'),
    // close-ups only (detailCoastLayers): the land wash's colour with no coastline in it, z4 tiles only
    'chart-wash-land-full': { ...raster('wash-land-full'), minzoom: 4 },
    'chart-glaze': raster('glaze'),
    'chart-peaks': tiles('peaks'),
    'chart-tufts': tiles('tufts'),
    'chart-waves': tiles('waves'),
  }
}

/**
 * A mountain's size ON THE GROUND: it doubles with every zoom level, exactly like the map under it.
 * Bart 2026-11-23: "if we zoom out and in, the mountains appear in different places. that should not
 * be possible as mountains never move. The mountains should be much smaller on a zoomed out view."
 * They used to keep nearly one screen size, so zoomed out each one covered a whole country and the
 * collision box picked a different handful at every zoom. Now every peak always shows, where it is,
 * at the size of the land it stands on. GEO_SIZE_Z4 makes a size-1 glyph about one peak spacing wide
 * at z4 (85 km, build-chart-data.py RIDGE_SPACING_KM). Still capped by the distance to the coast.
 */
const GEO_SIZE_Z4 = 0.18
const fittedSize = (scale) => ['interpolate', ['exponential', 2], ['zoom'],
  3, ['min', ['*', scale * GEO_SIZE_Z4 / 2, ['get', 'sz']], ['/', ['get', 'fit'], kmAt(CAP_KM_Z4, 3)]],
  7, ['min', ['*', scale * GEO_SIZE_Z4 * 8, ['get', 'sz']], ['/', ['get', 'fit'], kmAt(CAP_KM_Z4, 7)]]]

/** Rank r: nothing below z2, a sixth of rank 0 up to z3, a third below z3.5, then one more rank per level. Size 0 = hidden. */
const someOfRank0 = (every) => ['all', ['==', ['get', 'r'], 0], ['==', ['%', ['round', ['*', ['get', 'sz'], 100]], every], 0]]
const waveSize = (scale) => ['step', ['zoom'],
  0,  // none on the world view: there the jittered grid reads as rows
  2, ['case', someOfRank0(6), ['*', scale * 0.7, ['get', 'sz']], 0],
  3, ['case', someOfRank0(3), ['*', scale * 0.75, ['get', 'sz']], 0],
  3.5, ['case', ['<=', ['get', 'r'], 0], ['*', scale, ['get', 'sz']], 0],
  4.5, ['case', ['<=', ['get', 'r'], 1], ['*', scale * 1.07, ['get', 'sz']], 0],
  5.5, ['case', ['<=', ['get', 'r'], 2], ['*', scale * 1.13, ['get', 'sz']], 0],
  6.5, ['*', scale * 1.2, ['get', 'sz']]]

// Thin when zoomed out: at the continent view a full-weight line along every fjord read as spiky.
const coastWidth = (w) => ['interpolate', ['linear'], ['zoom'], 2, w * 0.35, 3.5, w * 0.55, 4.3, w * 0.9, 5, w, 7, w * 1.4]
/**
 * An illustrator draws a few meaningful islands, not every speck (Bart 10-26: "small islands … look like
 * bugs"). A ring shows from the zoom where it is big enough to read; the voyages' landfalls (k=1) always.
 * Returned as a paint value (opacity), since a zoom expression may not sit inside a filter.
 * Bart 11-24 ("certain islands from the netherlands are not shown"): a country view draws its islands, so the
 * Wadden islands (Texel 130 km2 to Schiermonnikoog 19 km2) are all in from z5. Only the rows from z3.5 on changed,
 * which the glaze tiles never read (TILE_ZOOM_RULE stops at z2.5), so no tile needed baking again.
 */
// MUST equal ISLET_KM2 in scripts/build-chart-data.py (the glaze tiles bake the same rule).
// The outlines are already simplified and smoothed at build time. MapLibre's own per-tile
// simplification on top (tolerance 1 px at the tile's zoom) re-cut the curves into steps between
// whole zooms: stair-stepped coasts at z3.3-3.8, the editor's default framing (tester 10-26).
export const GEOJSON_TOLERANCE = 0.2

// Bart 12-01: "why are cyprus and crete disappearing, they're pretty big islands and shouldn't disappear on any
// given zoom level". The world view hid every island under 20 000 km² (Cyprus 9 200, Crete 8 300): an island of
// 5 000 km² or more is now drawn at every zoom; only specks wait for a closer view.
export const ISLET_KM2 = [[0, 5000], [2.5, 3000], [3.5, 800], [4.5, 40], [5, 10], [5.5, 0]]
const shownAtZoom = (on = 1) => ['step', ['zoom'],
  ...ISLET_KM2.flatMap(([z, km2], i) => [...(i ? [z] : []), ['case', ['any', ['==', ['get', 'k'], 1], ['>=', ['get', 'a'], km2]], on, 0]])]

/**
 * Lakes are not specks: a lake the size of Balkhash or Issyk-Kul belongs on a map of Asia, where the islet rule hid
 * every lake under 20 000 km² and left the land wash's pale hole where it should be (Bart 2026-11-21: "all the lakes
 * are not blue … these need the same treatment as other lakes"). Their own, much lower, size per zoom.
 */
export const LAKE_KM2 = [[0, 1000], [3.5, 300], [4.5, 50], [5.5, 0]]
const lakeAt = (z) => [...LAKE_KM2].reverse().find(([from]) => z >= from)[1]
const lakeShownAtZoom = (on = 1) => ['step', ['zoom'],
  ...LAKE_KM2.flatMap(([z, km2], i) => [...(i ? [z] : []), ['case', ['any', ['==', ['get', 'k'], 1], ['>=', ['get', 'a'], km2]], on, 0]])]
/** One zoom step for the shared coastline: a lake's ring by the lake rule, any other by the islet rule. */
const ringShownAtZoom = (on = 1) => {
  const zs = [...new Set([...ISLET_KM2, ...LAKE_KM2].map(([z]) => z))].sort((a, b) => a - b)
  const isleAt = (z) => [...ISLET_KM2].reverse().find(([from]) => z >= from)[1]
  const at = (z) => ['case', ['any', ['==', ['get', 'k'], 1], ['>=', ['get', 'a'], ['case', ['has', 'lake'], lakeAt(z), isleAt(z)]]], on, 0]
  return ['step', ['zoom'], ...zs.flatMap((z, i) => [...(i ? [z] : []), at(z)])]
}

const fadeIn = (from, to) => ['interpolate', ['linear'], ['zoom'], from, 0, from + 0.4, to]

/**
 * The chart's layers, bottom to top, split around the land so the lesson map can put rivers,
 * borders and cities between them: `under` sits below everything, `over` goes above the borders.
 * `coastline` is the lesson map's own source (the same drawn rings as chart-land).
 */
export function chartLayers (cfg = CHART) {
  const under = [
    { id: 'bg', type: 'background', paint: { 'background-color': cfg.seaColor, 'background-pattern': 'chart-sea' } },
    // The sea wash under the depth glaze (so the pale shallows stay), the shore bleed over it; both UNDER
    // the land fill, which clips them exactly at the coast.
    { id: 'chart-wash-sea', type: 'raster', source: 'chart-wash-sea', paint: { 'raster-opacity': cfg.seaWash, 'raster-resampling': 'linear', 'raster-fade-duration': 0 } },
    { id: 'chart-glaze', type: 'raster', source: 'chart-glaze', paint: { 'raster-opacity': cfg.glazeOpacity, 'raster-resampling': 'linear', 'raster-fade-duration': 0 } },
    { id: 'chart-sea-grain', type: 'fill', source: 'chart-world', paint: { 'fill-pattern': 'chart-sea-grain', 'fill-opacity': cfg.seaGrain } },
    { id: 'chart-bleed', type: 'raster', source: 'chart-bleed', paint: { 'raster-opacity': cfg.shoreBleed, 'raster-resampling': 'linear', 'raster-fade-duration': 0 } },
    { id: 'land', type: 'fill', source: 'chart-land', paint: { 'fill-pattern': 'chart-land', 'fill-opacity': shownAtZoom() } },
    // The land wash fades out just inside the coast (baked), so its raster edge never shows.
    { id: 'chart-wash-land', type: 'raster', source: 'chart-wash-land', paint: { 'raster-opacity': cfg.landWash, 'raster-resampling': 'linear', 'raster-fade-duration': 0 } },
    // Inland water (the IJsselmeer, Lake Geneva, the Great Lakes) painted as the sea: Natural Earth's
    // land has them filled in, and the chart had drawn the Netherlands without its IJsselmeer.
    { id: 'chart-lakes', type: 'fill', source: 'chart-lakes', paint: { 'fill-pattern': 'chart-sea', 'fill-opacity': lakeShownAtZoom() } },
    { id: 'chart-land-edge', type: 'line', source: 'coastline', layout: { 'line-join': 'round' },
      paint: { 'line-color': cfg.landEdgeColor, 'line-opacity': ringShownAtZoom(cfg.landEdgeOpacity),
        'line-width': ['interpolate', ['linear'], ['zoom'], 3, 3, 6, 8], 'line-offset': ['interpolate', ['linear'], ['zoom'], 3, -1.5, 6, -4] } },  // inside the land
    { id: 'chart-tufts', type: 'symbol', source: 'chart-tufts', 'source-layer': 'tufts', minzoom: cfg.ridgeMinZoom,
      layout: { 'icon-image': ['concat', 'chart-tuft-', FAMILY, '-', ['to-string', ['get', 'g']]], 'icon-allow-overlap': true, 'icon-size': fittedSize(cfg.ridgeScale * 0.57) },
      paint: { 'icon-opacity': fadeIn(cfg.ridgeMinZoom, cfg.tuftOpacity) } },
  ]
  const over = [
    // Offset from the same smoothed coast as the ink (one download), so it follows it without scribble.
    // The offshore dash belongs to the sea coast; a lake shore keeps only its ink line.
    // Not round islets: a dash ring on a speck read as sparkles (Tonga, the Wadden bars).
    { id: 'chart-coast-dash', type: 'line', source: 'coastline', minzoom: 3.5, filter: ['all', ['!', ['has', 'lake']], ['>=', ['get', 'a'], DASH_MIN_KM2]], layout: { 'line-join': 'round' },
      paint: { 'line-color': cfg.inkColor, 'line-opacity': shownAtZoom(cfg.dashOpacity), 'line-width': 1.3, 'line-dasharray': [3, 2.2],
        'line-offset': ['interpolate', ['linear'], ['zoom'], 3.5, cfg.dashOffset * 0.6, 5, cfg.dashOffset] } },
    { id: 'coast-bold', type: 'line', source: 'coastline', layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': cfg.inkColor, 'line-width': coastWidth(cfg.coastWidth), 'line-opacity': ringShownAtZoom() } },
    // Every ridge always shows, where it stands (no collision: that picked a different set at every
    // zoom, so the mountains seemed to move). The build spaces them, and their size follows the ground,
    // so a range reads as peaks, not a dark mass. Only peaks on real relief (scripts/chart-peaks-relief.py).
    { id: 'chart-ridges', type: 'symbol', source: 'chart-peaks', 'source-layer': 'peaks', minzoom: cfg.ridgeMinZoom,
      layout: { 'icon-image': ['concat', 'chart-', ['coalesce', ['get', 'i'], 'ridge'], '-', FAMILY, '-', ['to-string', ['get', 'g']]], 'icon-anchor': 'bottom', 'icon-padding': 0,
        'icon-allow-overlap': true, 'icon-ignore-placement': true, 'icon-size': fittedSize(cfg.ridgeScale) },
      paint: { 'icon-opacity': fadeIn(cfg.ridgeMinZoom, cfg.ridgeWash) } },
    // 4 in 9 marks, as in the approved lab: the full grid read as a busy sea.
    ...(cfg.waveOpacity > 0 ? [{ id: 'chart-waves', type: 'symbol', source: 'chart-waves', 'source-layer': 'waves', filter: ['<', ['%', ['round', ['*', ['get', 'sz'], 100]], 9], 4],
      layout: { 'icon-image': ['concat', 'chart-wave-', ['to-string', ['get', 'g']]], 'icon-allow-overlap': true, 'icon-size': waveSize(cfg.waveScale) },
      paint: { 'icon-opacity': cfg.waveOpacity } }] : []),
  ]
  return { under, over }
}

/**
 * The chart's layers that draw Natural Earth's smoothed coast as a line, and its lakes (blobs over Finland's
 * real ones; the detailed source cuts lakes from 2 km2 out of the land itself). From DETAIL_ZOOM on the real coast's
 * lines take over (map-detail-coast.js). The coarse land and its washes stay: they carry the chart's colour, and
 * the detailed tiles correct their shape from above (land where the old line ran short, sea where it ran across).
 */
export const COARSE_COAST_LAYERS = ['chart-lakes', 'chart-land-edge', 'chart-coast-dash', 'coast-bold']

/**
 * The close-up coast. The chart's rasters are baked at z4, about 8 km a pixel: past zoom 7 its land wash lies
 * across the Bosporus and its sea's depth colours are one blur. So a close-up is its own plate, faded in over
 * DETAIL_FADE zooms: one flat sea in the shallows' colour (with the sea's grain), the land wash kept for the
 * land's colour, and the real coast cut out over it.
 *   detail-sea         the sea everywhere, over the chart's sea rasters (source chart-world)
 *   detail-land        land paper where the real land reaches past the chart's smoothed land (under the land wash)
 *   detail-land-wash   the land wash's colour with no old coast in its alpha (build-detail-coast.py wash), handing
 *                      over from chart-wash-land, whose z4 coast shows as a seam once the real coast is drawn
 *   detail-water       every bit of water in a tile near land, OVER the land wash, so a strait stays water
 *   detail-land-edge, detail-coast-dash, detail-coast-bold: the chart's warm edge, offshore dash and ink, from
 *                      DETAIL_ZOOM, where the chart's own lines stop (COARSE_COAST_LAYERS)
 *
 * @returns {Array<{ layer: object, before: string }>}
 */
export function detailCoastLayers (cfg = CHART, { source = 'chart-detail', minzoom = 7 } = {}) {
  const lines = ['==', ['get', 'c'], 1]
  const water = ['==', ['get', 'w'], 1]
  const land = ['all', ['==', ['geometry-type'], 'Polygon'], ['!', ['has', 'w']]]
  const from = minzoom - DETAIL_FADE / 2
  const fade = (to = 1) => ['interpolate', ['linear'], ['zoom'], from, 0, from + DETAIL_FADE, to]
  const plate = (id) => ({ id, source, 'source-layer': 'coast', minzoom: from })
  const ink = (id) => ({ id, source, 'source-layer': 'coast', minzoom })
  const sea = (id) => ({ id, source: 'chart-world', minzoom: from })
  return [
    { before: 'land', layer: { ...sea('detail-sea'), type: 'fill', paint: { 'fill-color': cfg.detailWaterColor, 'fill-opacity': fade(), 'fill-antialias': false } } },
    { before: 'land', layer: { ...sea('detail-sea-grain'), type: 'fill', paint: { 'fill-pattern': 'chart-sea-grain', 'fill-opacity': fade(cfg.seaGrain), 'fill-antialias': false } } },
    { before: 'chart-wash-land', layer: { ...plate('detail-land'), type: 'fill', filter: land, paint: { 'fill-pattern': 'chart-land', 'fill-opacity': fade() } } },
    // the land's colour, over the real land and a little past it; the water below covers the rest
    { before: 'chart-lakes', layer: { id: 'detail-land-wash', type: 'raster', source: 'chart-wash-land-full', minzoom: from,
      paint: { 'raster-opacity': fade(cfg.landWash), 'raster-resampling': 'linear', 'raster-fade-duration': 0 } } },
    { before: 'chart-lakes', layer: { ...plate('detail-water'), type: 'fill', filter: water, paint: { 'fill-color': cfg.detailWaterColor, 'fill-opacity': fade(), 'fill-antialias': false } } },
    { before: 'chart-lakes', layer: { ...plate('detail-water-grain'), type: 'fill', filter: water, paint: { 'fill-pattern': 'chart-sea-grain', 'fill-opacity': fade(cfg.seaGrain), 'fill-antialias': false } } },
    { before: 'chart-tufts', layer: { ...ink('detail-land-edge'), type: 'line', filter: lines, layout: { 'line-join': 'round' },
      paint: { 'line-color': cfg.landEdgeColor, 'line-opacity': cfg.landEdgeOpacity, 'line-width': 8, 'line-offset': -4 } } },
    // Islets under a few hectares keep only their ink: a dashed ring on a rock reads as sparkles.
    { before: 'coast-bold', layer: { ...ink('detail-coast-dash'), type: 'line', filter: ['all', lines, ['>=', ['get', 'a'], 2]], layout: { 'line-join': 'round' },
      paint: { 'line-color': cfg.inkColor, 'line-opacity': cfg.dashOpacity, 'line-width': 1.3, 'line-dasharray': [3, 2.2], 'line-offset': cfg.dashOffset } } },
    { before: 'chart-ridges', layer: { ...ink('detail-coast-bold'), type: 'line', filter: lines, layout: { 'line-cap': 'round', 'line-join': 'round' },
      // the width the chart's own ink reaches at z7, held: the line is a pen stroke, not the ground
      paint: { 'line-color': cfg.inkColor, 'line-width': cfg.coastWidth * 1.4 } } },
  ]
}
/** Zooms over which the close-up plate fades in, centred on DETAIL_ZOOM. */
export const DETAIL_FADE = 1

/** The chart's own land wash, handing over to detail-land-wash across the same fade. Only while the detailed coast is on. */
export const coarseHandover = (cfg = CHART, minzoom = 7) => ({
  'chart-wash-land': { 'raster-opacity': ['interpolate', ['linear'], ['zoom'], minzoom - DETAIL_FADE / 2, cfg.landWash, minzoom + DETAIL_FADE / 2, 0] },
})

/**
 * What the close-up plate hides altogether once it is full: detail-sea is one opaque sheet over the whole world, so nothing of
 * the sea's rasters under it can be seen, and the old land wash has faded to nothing. MapLibre still laid each of them over the
 * hills on every frame, down to a town's streets; stopped at that zoom, nothing changes in the picture, and coming back out the
 * zoom itself brings them back. ('land' stays: it lies above detail-sea.)
 */
export const HIDDEN_BY_DETAIL = ['chart-wash-sea', 'chart-glaze', 'chart-sea-grain', 'chart-bleed', 'chart-wash-land']
/** From this zoom they are off. */
export const detailFullZoom = (minzoom = 7) => minzoom + DETAIL_FADE / 2

/** Every image the chart draws, with the pixel ratio it was painted at. */
export function chartImages () {
  const art = (file) => `${CHART_BASE}/art/${file}`
  return [
    { id: 'chart-sea', url: art('sea.webp'), pixelRatio: 1 },
    { id: 'chart-land', url: art('land.webp'), pixelRatio: 1 },
    { id: 'chart-sea-grain', url: art('sea-grain.webp'), pixelRatio: 1 },
    // ridges, hills and tufts: one atlas per land-colour family (build-chart-data.py glyph_atlases), cut up on load
    ...Array.from({ length: GLYPHS.families }, (_, f) => ({ id: `chart-glyphs-${f}`, url: art(`glyphs-${f}.webp?v=${CHART_DATA_VERSION.glyphs ?? ''}`), pixelRatio: 2, atlas: f })),
    // The wave strokes are vector; rasterised at 4x so they stay crisp on a projector.
    ...Array.from({ length: WAVE_GLYPHS }, (_, i) => ({ id: `chart-wave-${i}`, url: art(`wave-${i}.svg`), pixelRatio: 4, raster: [180, 36] })),
  ]
}

/** Which land-colour family a peak or tuft is drawn in (its `f`; tiles from before the families have none: 0). */
const FAMILY = ['to-string', ['coalesce', ['get', 'f'], 0]]

/** One family's atlas cut into its drawings: chart-ridge-<f>-<g>, chart-hill-<f>-<g>, chart-tuft-<f>-<g>. */
function addAtlas (map, img, family, pixelRatio) {
  const canvas = document.createElement('canvas')
  canvas.width = img.width; canvas.height = img.height
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(img, 0, 0)
  for (const [name, [x, y, w, h]] of Object.entries(GLYPHS.rects)) {
    const [kind, g] = name.split('-')
    const id = `chart-${kind}-${family}-${g}`
    if (!map.hasImage(id)) map.addImage(id, ctx.getImageData(x, y, w, h), { pixelRatio })
  }
}

/** Load the painted images into the map. A missing image costs that element, never the map. */
export function addChartImages (map, { origin = '', isGone = () => false } = {}) {
  const load = ({ id, url, pixelRatio, raster, atlas }) => new Promise((resolve) => {
    const img = raster ? new Image(raster[0], raster[1]) : new Image()
    img.onload = () => {
      try {
        if (isGone()) return resolve()
        if (atlas !== undefined) addAtlas(map, img, atlas, pixelRatio)
        else if (!map.hasImage(id)) map.addImage(id, img, { pixelRatio })
      } catch (_) { /* map torn down */ }
      resolve()
    }
    img.onerror = () => { console.warn(`[map-chart] missing ${url}`); resolve() }
    img.src = `${origin}${url}`
  })
  return Promise.all(chartImages().map(load))
}

/** The paper grain: one multiplied overlay over the canvas, fixed to the screen (the paper IS the screen). */
export function addChartPaper (el, cfg = CHART) {
  const paper = document.createElement('div')
  paper.className = 'lp-map-paper'
  paper.style.cssText = `position:absolute;inset:0;pointer-events:none;z-index:1;mix-blend-mode:multiply;opacity:${cfg.paperOpacity};background:url(${CHART_BASE}/art/paper.webp)`
  el.appendChild(paper)
  return paper
}

/** The rivers' paint (the lesson map's `rivers` layer): a watercolour line, wider for a major river (low scalerank) and
 *  growing as the map zooms in, so a river reads at a region view and does not turn into a cable up close. */
export function riverPaint (cfg = CHART) {
  const byRank = (k) => ['*', cfg.riverWidth * k, ['interpolate', ['linear'], ['to-number', ['coalesce', ['get', 'scalerank'], 6]], 1, 1, 6, 0.4]]
  return {
    'line-color': cfg.riverColor,
    'line-opacity': cfg.riverOpacity,
    'line-width': ['interpolate', ['exponential', 1.5], ['zoom'], 2, byRank(0.5), 4, byRank(1), 7, byRank(2.2)],
  }
}

/**
 * A named region (lesson.json map.region, e.g. the Fertile Crescent from public/map-regions) as a wash of green
 * paint: a translucent fill, and over its edge a wide line blurred as wide as it is, so the wash fades out
 * instead of stopping at a line, and pools a little at the rim the way a watercolour wash dries. No outline.
 * Under the rivers, so the Tigris and Euphrates read through the green.
 */
// fresher and stronger than the land under it: the earth-coloured map is already green along the rivers (11-12)
export const REGION_GREEN = '#5f9e2f'
export function regionLayers (source) {
  const edge = ['interpolate', ['linear'], ['zoom'], 2, 10, 4, 22, 6, 40]
  return [
    { id: `${source}-wash`, type: 'fill', source, paint: { 'fill-color': REGION_GREEN, 'fill-opacity': 0.38 } },
    { id: `${source}-edge`, type: 'line', source, layout: { 'line-join': 'round' },
      paint: { 'line-color': REGION_GREEN, 'line-opacity': 0.48, 'line-width': edge, 'line-blur': edge } },
  ]
}

/** A route (lesson.json map.route) drawn in the chart's own ink: a dashed sepia trail, as a hand marks a journey. */
export function routeLayer (source, cfg = CHART) {
  return {
    id: source, type: 'line', source, layout: { 'line-cap': 'round', 'line-join': 'round' },
    paint: { 'line-color': cfg.inkColor, 'line-opacity': 0.85, 'line-width': ['interpolate', ['linear'], ['zoom'], 2, 1.6, 6, 3], 'line-dasharray': [2, 1.6] },
  }
}

/** Re-paint every chart property from the live config. The tuner's only way to touch the map. */
export function applyChartPaint (map, cfg, paper = null) {
  const { under, over } = chartLayers(cfg)
  for (const layer of [...under, ...over, ...detailCoastLayers(cfg).map((d) => d.layer)]) {
    if (!map.getLayer(layer.id)) continue
    for (const [k, v] of Object.entries(layer.paint || {})) { try { map.setPaintProperty(layer.id, k, v) } catch (_) { /* not ready */ } }
    for (const [k, v] of Object.entries(layer.layout || {})) { try { map.setLayoutProperty(layer.id, k, v) } catch (_) { /* not ready */ } }
  }
  if (map.getSource?.('chart-detail')) {
    for (const [id, paint] of Object.entries(coarseHandover(cfg))) {
      if (map.getLayer(id)) for (const [k, v] of Object.entries(paint)) { try { map.setPaintProperty(id, k, v) } catch (_) { /* not ready */ } }
    }
  }
  if (map.getLayer('rivers')) for (const [k, v] of Object.entries(riverPaint(cfg))) { try { map.setPaintProperty('rivers', k, v) } catch (_) { /* not ready */ } }
  if (paper) paper.style.opacity = String(cfg.paperOpacity)
}

/** Dev tuner controls. Each owns its key in `cfg` and repaints through applyChartPaint. */
export function chartTunerControls (map, cfg, paper = null) {
  const set = (key) => (v) => { cfg[key] = v; applyChartPaint(map, cfg, paper) }
  const range = (key, label, min, max, step) => ({ key, label, min, max, step, value: CHART[key], apply: set(key) })
  const color = (key, label) => ({ key, label, type: 'color', value: CHART[key], apply: set(key) })
  return [
    range('seaWash', 'Sea washes', 0, 1, 0.05),
    range('seaGrain', 'Sea granulation', 0, 1, 0.05),
    range('shoreBleed', 'Shore bleed', 0, 1, 0.05),
    range('landWash', 'Land washes', 0, 1, 0.05),
    range('glazeOpacity', 'Depth glaze', 0, 2, 0.05),
    range('landEdgeOpacity', 'Warm coast edge', 0, 1, 0.05),
    color('landEdgeColor', 'Coast edge colour'),
    color('detailWaterColor', 'Close-up strait colour'),
    color('inkColor', 'Ink'),
    range('coastWidth', 'Coast line width', 0.5, 4, 0.1),
    range('dashOffset', 'Dash offset (px, plus = sea)', -16, 16, 1),
    range('dashOpacity', 'Dash opacity', 0, 1, 0.05),
    range('ridgeScale', 'Ridge size', 0.4, 3, 0.05),
    range('ridgeWash', 'Ridge opacity', 0, 1, 0.05),
    range('tuftOpacity', 'Tuft opacity', 0, 1, 0.05),
    range('waveScale', 'Wave size', 0.5, 3, 0.05),
    range('waveOpacity', 'Wave opacity', 0, 1, 0.05),
    range('paperOpacity', 'Paper grain', 0, 0.5, 0.01),
    color('riverColor', 'River colour'),
    range('riverWidth', 'River width', 0.3, 4, 0.1),
    range('riverOpacity', 'River opacity', 0, 1, 0.05),
  ]
}
