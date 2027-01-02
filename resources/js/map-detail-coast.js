/**
 * map-detail-coast.js — the real coastline for close-ups on the lesson map.
 *
 * Bart, 2026-12-19: "We can't zoom in too much. I need a bit more detail in for example
 * Constantinople, where the chain was. I can't realistically show this chain because the Bosporus
 * is not detailed enough." The chart's own coast (map-chart.js) is Natural Earth 1:50m smoothed to
 * about 3 km, drawn for a continent: the Golden Horn is not in it at all, and the map stopped at
 * zoom 6. From DETAIL_ZOOM on, the chart hands its land and its ink to this one: OpenStreetMap's
 * coastline (via Overture Maps' land polygons, ODbL), baked by scripts/build-detail-coast.py into
 * one PMTiles file, so the server holds a single file rather than a hundred thousand tiles.
 *
 * The file is media, not code: it is git-ignored and rsynced on its own (docs/detail-coast.md).
 * Without it (a fresh checkout, a server it was never copied to) nothing changes: the map keeps its
 * old coast and its old zoom limit. That is decided once per page from the file's header.
 */
import { Protocol, PMTiles } from 'pmtiles'

export const DETAIL_COAST_URL = '/map-detail/coast.pmtiles'
/** From this zoom the chart's land and ink are this file's. Below it Natural Earth's smoother line reads better. */
export const DETAIL_ZOOM = 7
/** The closest the lesson map goes once the real coast is there: the Golden Horn's chain is ~750 m, ~200 px here. */
export const DETAIL_MAX_ZOOM = 15
/** The source name in the style. */
export const DETAIL_SOURCE = 'chart-detail'

/** A town's hills (city-pack.js): the same files, read through hillTile. */
export const HILLS_PROTOCOL = 'hills'

/**
 * A town's file of hills holds close-up tiles for the town only, and coarser ones around it. For a tile that is not in the file the
 * pmtiles protocol answers "empty", and MapLibre takes that for flat ground known: whether the slopes beyond the town stood there then
 * hung on which coarse tiles happened to be left over from the flight in (Cordoba's far slope was missing in one visit out of four,
 * check 58). "Not found" makes it look for the coarser tile, every time.
 */
export const hillTile = (from) => async (params, abort) => {
  const got = await from.tilev4({ ...params, url: params.url.replace(/^hills:/, 'pmtiles:') }, abort)
  if (params.type !== 'json' && !got?.data) throw Object.assign(new Error('no such tile of hills'), { status: 404 })
  return got
}

let protocol = null
let available = null

/**
 * Whether the detailed coast can be drawn on this page. Registers the pmtiles:// protocol with
 * MapLibre the first time; asks for the file's header once, however many maps ask.
 *
 * @param {object} maplibregl the MapLibre module (resources/js/maplibre.js)
 * @param {string} [origin]
 * @returns {Promise<boolean>}
 */
export function detailCoastAvailable (maplibregl, origin = location.origin) {
  if (available) return available
  try {
    protocol = new Protocol()
    maplibregl.addProtocol('pmtiles', protocol.tile)
    maplibregl.addProtocol(HILLS_PROTOCOL, hillTile(protocol))
    const archive = new PMTiles(`${origin}${DETAIL_COAST_URL}`)
    protocol.add(archive)
    available = archive.getHeader().then((h) => Boolean(h && h.maxZoom >= DETAIL_ZOOM), () => false)
  } catch (_) {
    available = Promise.resolve(false)
  }
  return available
}

/** The style source for the detailed coast (vector layer `coast`: land polygons, and the coast lines with c = 1). */
export const detailCoastSource = (origin = location.origin) => ({
  type: 'vector',
  url: `pmtiles://${origin}${DETAIL_COAST_URL}`,
  attribution: '© OpenStreetMap contributors (ODbL), via Overture Maps',
})
