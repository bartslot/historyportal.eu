// Whether the map draws a city's hills yet. Straight after a jump into a city its elevation tiles are still on the way:
// the map then draws the flat ground or a coarse parent tile, and what is made to stand on the real hills hangs over it.

const OFF_M = 12;   // the drawn ground may be this far off the archive's (a coarser tile) and still be the hills

/**
 * At the middle of the view and eight points round it the drawn height is there and near the archive's.
 * @param {{lng:number, lat:number}} centre
 * @param {number} radius metres
 * @param {((lng:number, lat:number) => number|null)|null} dem the archive's heights; null: any drawn height will do
 * @param {(lng:number, lat:number) => number|null} drawn the height the map draws (0 or null where it has none)
 */
export function groundDrawn(centre, radius, dem, drawn) {
  const dLat = radius / 110574, dLng = radius / (111320 * Math.cos((centre.lat * Math.PI) / 180));
  let known = 0, there = 0;
  for (let i = 0; i < 9; i++) {
    const a = (i / 8) * Math.PI * 2, k = i === 8 ? 0 : 1;
    const lng = centre.lng + k * Math.cos(a) * dLng, lat = centre.lat + k * Math.sin(a) * dLat;
    const want = dem ? dem(lng, lat) : null;
    if (dem && !(want > 0.5)) continue;   // outside the archive, or no height there
    known++;
    const have = drawn(lng, lat);
    if (have > 0.5 && (want === null || Math.abs(have - want) <= OFF_M)) there++;
  }
  return there >= known * 0.75;
}
