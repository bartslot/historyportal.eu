/**
 * Which piece of which tile lies on which piece of the hills, worked out once instead of on every frame.
 *
 * With the hills on, MapLibre (6.14, TerrainTileManager) asks for every tile of every source, on every frame, on which terrain
 * tiles it lies and with what matrix. At a town's start view that was 25 sources times 17 tiles times 17, near a third of the
 * main thread's time in a frame, and the answer only depends on the two tiles' names. Here it is kept as long as the same
 * terrain tiles are in view; for a new set only the new pairs are worked out, by MapLibre's own function.
 */

/** Pairs kept before all are let go of: some sixty sets of tiles, more than a flight sees. */
export const PAIRS_MAX = 20000

/**
 * @param {Function} own TerrainTileManager.prototype._getTerrainCoordsForRegularTile
 * @returns {Function} the same, with a memory for each manager
 */
export function remembered (own) {
  const memories = new WeakMap()
  return function (tileID) {
    let m = memories.get(this)
    if (!m) memories.set(this, m = { keys: null, set: '', whole: new Map(), pairs: new Map(), count: 0 })
    const keys = this._renderableTilesKeys
    if (m.keys !== keys) {                 // a new list every frame, mostly of the same tiles
      const set = keys.join()
      if (set !== m.set) { m.set = set; m.whole.clear() }
      m.keys = keys
    } else if (m.whole.size === 0) m.set = keys.join()   // still being filled when it was first asked
    let coords = m.whole.get(tileID.key)
    if (coords) return coords
    if (m.count > PAIRS_MAX) { m.pairs.clear(); m.count = 0 }
    let known = m.pairs.get(tileID.key)
    if (!known) m.pairs.set(tileID.key, known = new Map())
    coords = {}
    for (const key of keys) {
      let coord = known.get(key)
      if (coord === undefined) {
        coord = own.call({ _renderableTilesKeys: [key], _tiles: this._tiles }, tileID)[key] ?? null
        known.set(key, coord)
        m.count++
      }
      if (coord) coords[key] = coord
    }
    m.whole.set(tileID.key, coords)
    return coords
  }
}

/**
 * Give this map's hills that memory, now or when they first come on. Safe to call twice.
 * @param {import('maplibre-gl').Map} map
 */
export function rememberTerrainCoords (map) {
  const start = () => {
    const proto = map.terrain?.tileManager && Object.getPrototypeOf(map.terrain.tileManager)
    if (!proto) return false
    if (typeof proto._getTerrainCoordsForRegularTile === 'function' && !proto._remembersCoords) {
      Object.defineProperty(proto, '_remembersCoords', { value: true })
      proto._getTerrainCoordsForRegularTile = remembered(proto._getTerrainCoordsForRegularTile)
    }
    return true
  }
  if (!start()) {
    const on = () => { if (start()) map.off('terrain', on) }
    map.on?.('terrain', on)
  }
  // the flat map's way of finding tiles (the globe's has a memory of its own), met once the class is close in
  if (forgets.has(map)) return
  forgets.add(map)
  let forget = null
  map.on?.('render', () => {
    if (forget) { forget(); return }
    if (!map.terrain) return
    const proto = Object.getPrototypeOf(map._camera?.transform?.getCoveringTilesDetailsProvider?.() ?? {})
    if (typeof proto?.getTileBoundingVolume !== 'function' || typeof proto.getWrap !== 'function' || proto.constructor === Object || 'swapBuffers' in proto || typeof proto.allowWorldCopies !== 'function' || !proto.allowWorldCopies()) return
    if (!boundsOf.has(proto)) boundsOf.set(proto, rememberBounds(proto))
    forget = boundsOf.get(proto)
  })
  map.on?.('data', (e) => { if (e.tile && forget && map.terrain) forget() })
}
const forgets = new WeakSet(), boundsOf = new WeakMap()

/**
 * How high the ground of a tile reaches, asked once a frame instead of once a source: each source looks for its tiles from the
 * whole world down, through the same boxes, and with the hills on every box asks the hills for its lowest and highest point.
 * The answers are let go of after every frame, and when a tile of the hills comes in.
 * @param {{getTileBoundingVolume: Function}} proto MapLibre's MercatorCoveringTilesDetailsProvider
 * @returns {() => void} forget
 */
export function rememberBounds (proto) {
  const own = proto.getTileBoundingVolume, known = new Map()
  let terrain = null
  proto.getTileBoundingVolume = function (tileID, wrap, elevation, options) {
    if (!options?.terrain) return own.call(this, tileID, wrap, elevation, options)
    if (options.terrain !== terrain) { known.clear(); terrain = options.terrain }
    const key = `${tileID.z}/${tileID.x}/${tileID.y}/${wrap}/${elevation}`
    let box = known.get(key)
    if (!box) known.set(key, box = own.call(this, tileID, wrap, elevation, options))
    return box
  }
  return () => { known.clear(); terrain = null }
}
