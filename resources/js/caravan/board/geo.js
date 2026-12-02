/**
 * The class board's map geometry, pure (vitest: __tests__/geo.test.js): the projection, stops
 * pushed apart where real geography crowds them (the Volga ferry sits 9 px from Astrakhan), and
 * the fan of team tokens around one stop.
 */

const RAD = Math.PI / 180

/** The box around [{lng, lat}], in degrees. */
export function boundsOf (points) {
  const lngs = points.map(p => p.lng)
  const lats = points.map(p => p.lat)
  return { w: Math.min(...lngs), e: Math.max(...lngs), s: Math.min(...lats), n: Math.max(...lats) }
}

/**
 * Equirectangular with x shrunk by cos(middle latitude): true enough for a strip 45 degrees wide.
 * Fits `bounds` inside width x height (less `pad` px on every side), centred.
 * @returns {(lng: number, lat: number) => [number, number]} pixels from the top left
 */
export function makeProjection (bounds, width, height, pad = 0) {
  const k = Math.cos(((bounds.s + bounds.n) / 2) * RAD)
  const spanX = Math.max((bounds.e - bounds.w) * k, 1e-6)
  const spanY = Math.max(bounds.n - bounds.s, 1e-6)
  const scale = Math.max(0, Math.min((width - 2 * pad) / spanX, (height - 2 * pad) / spanY))
  const cx = ((bounds.w + bounds.e) / 2) * k
  const cy = (bounds.s + bounds.n) / 2
  return (lng, lat) => [width / 2 + (lng * k - cx) * scale, height / 2 - (lat - cy) * scale]
}

/**
 * Push points apart until no two are closer than `minDist`, each moving half the overlap. Returns
 * new points; the input is untouched. Two points on the same spot part left and right. With `box`
 * ({x0, y0, x1, y1}) every point is also kept inside it (tokens never leave the map).
 * ponytail: O(n^2) per round, fine for 21 stops or 15 tokens; a grid if a board ever has hundreds.
 */
export function spread (points, minDist, rounds = 60, box = null) {
  const p = points.map(({ x, y }) => ({ x, y }))
  const keepIn = () => {
    if (!box) return false
    let moved = false
    for (const q of p) {
      const x = Math.min(box.x1, Math.max(box.x0, q.x))
      const y = Math.min(box.y1, Math.max(box.y0, q.y))
      if (x !== q.x || y !== q.y) { q.x = x; q.y = y; moved = true }
    }
    return moved
  }
  keepIn()
  for (let round = 0; round < rounds; round++) {
    let moved = false
    for (let i = 0; i < p.length; i++) {
      for (let j = i + 1; j < p.length; j++) {
        let dx = p[j].x - p[i].x
        let dy = p[j].y - p[i].y
        let d = Math.hypot(dx, dy)
        if (d >= minDist - 1e-6) continue
        if (d < 1e-6) { dx = 1; dy = 0; d = 1 }
        const push = (minDist - d) / 2
        const ux = dx / d
        const uy = dy / d
        p[i].x -= ux * push; p[i].y -= uy * push
        p[j].x += ux * push; p[j].y += uy * push
        moved = true
      }
    }
    if (keepIn()) moved = true
    if (!moved) break
  }
  return p
}

/**
 * Where `count` tokens of `size` px sit around a stop, as offsets from its centre: rings from
 * `radius` outwards, each ring filled from the top and centred on it, so one team sits straight
 * above the stop and two sit either side of the top. No two tokens overlap (chords >= size + gap).
 * @returns {{x: number, y: number}[]}
 */
export function fanOut (count, size, radius, gap = Math.max(2, size * 0.12)) {
  const step = size + gap
  const out = []
  for (let ring = 0; out.length < count; ring++) {
    const r = radius + ring * step
    const capacity = Math.max(1, Math.floor(Math.PI / Math.asin(Math.min(1, step / (2 * r)))))
    const m = Math.min(capacity, count - out.length)
    const angle = (2 * Math.PI) / capacity
    for (let j = 0; j < m; j++) {
      const a = -Math.PI / 2 + (j - (m - 1) / 2) * angle
      out.push({ x: r * Math.cos(a), y: r * Math.sin(a) })
    }
  }
  return out
}

/** An SVG path for a flat [lng, lat, lng, lat, ...] ring. */
export function ringPath (ring, project) {
  let d = ''
  for (let i = 0; i < ring.length; i += 2) {
    const [x, y] = project(ring[i], ring[i + 1])
    d += `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`
  }
  return d ? `${d}Z` : ''
}
