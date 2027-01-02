/**
 * The two MapLibre internals our globe layers need that MapLibre 6 took away.
 *
 * Dependency-free on purpose: the unit tests import the modules that use these without loading
 * MapLibre itself.
 */

export const EARTH_RADIUS_M = 6371008.8   // MapLibre's earthRadius

/**
 * The map's camera transform. MapLibre 6 removed `map.transform` (the Map now holds a Camera) and
 * has no public getter for `cameraPosition`, which the globe overlays need in planet space; the
 * transform is still there as `map._camera.transform`. `map.transform` stays as the fallback for
 * MapLibre 5 and for the test stubs that hand one in.
 */
export const mapTransform = (map) => map?._camera?.transform ?? map?.transform

const D2R = Math.PI / 180

/**
 * MapLibre 5's `transform.getMatrixForModel(lngLat, altitude)`, removed in 6 with no replacement:
 * the model matrix that stands a metre-scaled three.js model on the ground at `lngLat`, +Y up.
 * `globe` picks the vertical-perspective form, as MapLibre 5 did whenever the globe was rendering
 * (that is when the custom layer's `shaderData.variantName` is 'globe'); otherwise mercator.
 *
 * @param {[number, number] | {lng: number, lat: number}} lngLat
 * @param {number} altitude  metres above sea level
 * @param {boolean} globe
 * @returns {number[]} column-major 4x4
 */
export const modelMatrix = (lngLat, altitude = 0, globe = true) => {
  const lng = Array.isArray(lngLat) ? lngLat[0] : lngLat.lng
  const lat = Array.isArray(lngLat) ? lngLat[1] : lngLat.lat

  if (globe) {
    // rotateY(lng) · rotateX(-lat) · translate(0, 0, 1 + alt/R) · rotateX(90°) · scale(1/R)
    const s = 1 / EARTH_RADIUS_M
    const d = 1 + altitude / EARTH_RADIUS_M
    const sl = Math.sin(lng * D2R), cl = Math.cos(lng * D2R)
    const sp = Math.sin(lat * D2R), cp = Math.cos(lat * D2R)
    // Columns of rotateY(lng) · rotateX(-lat): east, north, outward normal.
    const east = [cl, 0, -sl]
    const north = [-sl * sp, cp, -cl * sp]
    const normal = [sl * cp, sp, cl * cp]
    // rotateX(90°) sends model Y to the normal and model Z to minus north.
    return [
      ...east.map((v) => v * s), 0,
      ...normal.map((v) => v * s), 0,
      ...north.map((v) => -v * s), 0,
      ...normal.map((v) => v * d), 1,
    ]
  }

  // translate(mercator) · rotateZ(180°) · rotateX(90°) · scale(-s, s, s)
  const circumference = 2 * Math.PI * EARTH_RADIUS_M
  const x = (180 + lng) / 360
  const y = (180 - (180 / Math.PI) * Math.log(Math.tan(Math.PI / 4 + (lat * D2R) / 2))) / 360
  const s = 1 / (circumference * Math.cos(lat * D2R))   // meterInMercatorCoordinateUnits
  return [
    s, 0, 0, 0,
    0, 0, s, 0,
    0, s, 0, 0,
    x, y, altitude * s, 1,
  ]
}

/** How near (degrees) the top edge of the screen may come to the horizon: pitch + fov / 2 = 90. */
export const HORIZON_GAP = 0.05
/**
 * MapLibre's guard for `transformCameraUpdate`. With the top edge exactly on the horizon a corner of the screen meets
 * the ground at infinity, and MapLibre 6 (`getVisibleUnwrappedCoordinates`) counts the copies of the world up to there
 * for ever: tilting a town down with the mouse, in half degrees, froze the page for good (Mac check 5, 2026-12-24).
 * The camera steps over that one angle; everything else stays as asked.
 *
 * @param {{pitch: number, fov: number}} tr the camera asked for
 * @returns {{pitch?: number}} what to change of it
 */
export const offTheHorizon = ({ pitch, fov }) => {
  const level = 90 - fov / 2, off = pitch - level
  return Math.abs(off) < HORIZON_GAP ? { pitch: level + (off > 0 ? HORIZON_GAP : -HORIZON_GAP) } : {}
}

/**
 * One more frame when the map comes to rest on hills. MapLibre 6 picks the ground tiles of a frame with the heights it knew before it, then
 * raises the camera to the ground under it and calls itself idle: on a hill (Carthage's Byrsa) five tiles in the front of the picture stayed
 * out, and one saw the streaked skirts of their neighbours until the mouse moved (Mac check 38, 2026-12-29). Once per resting camera.
 *
 * @returns {() => void} stop
 */
export const settleGround = (map) => {
  let last = ''
  const again = () => {
    if (!map.terrain) return
    const c = map.getCenter(), now = [c.lng, c.lat, map.getZoom(), map.getPitch(), map.getBearing(), mapTransform(map)?.elevation].join()
    if (now !== last) { last = now; map.triggerRepaint() }
  }
  const moved = () => { last = '' }   // also when a move ends where the last one did
  map.on('idle', again)
  map.on('movestart', moved)
  return () => { map.off('idle', again); map.off('movestart', moved) }
}
