/**
 * The class board's map geometry, pure (vitest: __tests__/geo.test.js): the projection, stops
 * pushed apart where real geography crowds them (the Volga ferry sits 9 px from Astrakhan), and
 * where the team tokens go around their stops.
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
 * new points; the input is untouched. Two points on the same spot part left and right.
 * ponytail: O(n^2) per round, fine for 21 stops; a grid if a board ever has hundreds.
 */
export function spread (points, minDist, rounds = 60) {
  const p = points.map(({ x, y }) => ({ x, y }))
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
    if (!moved) break
  }
  return p
}

/**
 * Where every stop's team tokens go: each token on the nearest free spot around its stop, ring by
 * ring outwards from the group's `r0`, and on a ring the angle nearest the group's `angle` first.
 * Free means inside `box` ({x0, y0, x1, y1}), `size / 2` clear of every `fixed` circle ({x, y, r}:
 * the stop icons and city names), `size + gap` from every token placed before it, and no nearer any
 * of `homes` (every stop's centre) than its own stop, so a token never reads as another stop's
 * (tester 12-02: Astrakhan's teams by Saray). Greedy in the order given, so the same teams always
 * land on the same spots. `soft` circles (the roads) count as well, but they are the first to give
 * way: a token with no free spot within `rings` rings (a full map) takes the nearest spot only a soft
 * circle is on, and only when there is none of those either its first spot on its own side anyway
 * (tester 12-03: a token under "Saray" when the roads left Saray no room).
 * ponytail: tokens x rings x angles x (fixed + tokens) checks, about 10^5 for fifteen teams.
 * @param {{x: number, y: number, count: number, r0: number, angle?: number}[]} groups
 * @returns {{x: number, y: number}[][]} per group, its tokens' centres
 */
export function placeTokens (groups, size, { gap = 2, box = null, fixed = [], soft = [], homes = [], rings = 12 } = {}) {
  const placed = []
  const home = (q, own) => {
    const mine = Math.hypot(q.x - own.x, q.y - own.y)
    return homes.every(h => Math.hypot(q.x - h.x, q.y - h.y) >= mine - 1e-6)
  }
  const inBox = (q) => !box || (q.x >= box.x0 && q.x <= box.x1 && q.y >= box.y0 && q.y <= box.y1)
  const clear = (q, circles) => circles.every(f => Math.hypot(q.x - f.x, q.y - f.y) >= f.r + size / 2)
  const hard = (q) => clear(q, fixed) && placed.every(p => Math.hypot(q.x - p.x, q.y - p.y) >= size + gap)
  const step = (size + gap) / 2
  return groups.map(({ x, y, count, r0, angle = -Math.PI / 2 }) => {
    const out = []
    for (let n = 0; n < count; n++) {
      let spot = null
      let near = null   // the nearest spot only a soft circle is on
      let first = null
      for (let k = 0; k < rings && !spot; k++) {
        const r = r0 + k * step
        const m = Math.max(8, Math.ceil((2 * Math.PI * r) / (size / 3)))
        for (let j = 0; j < m && !spot; j++) {
          const turn = (j % 2 ? 1 : -1) * Math.ceil(j / 2)   // 0, +1, -1, +2, -2, ...
          const a = angle + (turn * 2 * Math.PI) / m
          const q = { x: x + r * Math.cos(a), y: y + r * Math.sin(a) }
          if (!inBox(q) || !home(q, { x, y })) continue
          first = first ?? q
          if (!hard(q)) continue
          near = near ?? q
          if (clear(q, soft)) spot = q
        }
      }
      spot = spot ?? near ?? first ?? { x, y: y - r0 }
      placed.push(spot)
      out.push(spot)
    }
    return out
  })
}

/**
 * The side of point `p` with the most room: away from the `others` ({x, y}) within `reach`, nearer
 * ones pushing harder, with a slight lift (above a stop is where the eye looks first). Radians.
 */
export function roomiest (p, others, reach, lift = 0.6) {
  let vx = 0
  let vy = -lift
  for (const o of others) {
    const dx = p.x - o.x
    const dy = p.y - o.y
    const d = Math.hypot(dx, dy)
    if (d < 1 || d > reach) continue
    const w = 1 - d / reach
    vx += (dx / d) * w
    vy += (dy / d) * w
  }
  return Math.atan2(vy, vx)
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
