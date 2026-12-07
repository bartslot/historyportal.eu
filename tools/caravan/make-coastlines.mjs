#!/usr/bin/env node
/**
 * The caravan class board's land outlines: Natural Earth land and lakes from public/map-chart,
 * clipped to the Silk Road window (Black Sea to Issyk-Kul), simplified, rounded to 0.01 degree.
 *
 *   node tools/caravan/make-coastlines.mjs
 *
 * Writes resources/js/caravan/board/coastlines.json: { bbox: [w, s, e, n], land: [ring], lakes: [ring] },
 * each ring a flat [lng, lat, lng, lat, ...]. Land polygons keep their holes (the Caspian), so the
 * board fills them even-odd.
 *
 * The window (lng 26-94, lat 26-62) is far wider than the route (lng 39-81, lat 42-48) so the board
 * fills any panel shape with land and sea instead of a blank band. The Aral is Natural Earth's modern
 * remnant, not its 1341 shore.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('../../', import.meta.url))
const BOX = { w: 26, s: 26, e: 94, n: 62 }
const TOLERANCE = 0.02      // degrees: about 2 km, below a pixel on a 1920 board
const MIN_AREA = 500        // Natural Earth's `a`: drops specks of islands and ponds
const MIN_POINTS = 4

const read = (name) => JSON.parse(readFileSync(`${ROOT}public/map-chart/${name}.geojson`, 'utf8'))

/** Sutherland-Hodgman against one edge of the box. */
function clipEdge (ring, inside, cross) {
  const out = []
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i]
    const b = ring[(i + 1) % ring.length]
    const ain = inside(a)
    const bin = inside(b)
    if (ain) out.push(a)
    if (ain !== bin) out.push(cross(a, b))
  }
  return out
}

const atX = (x) => (a, b) => [x, a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0])]
const atY = (y) => (a, b) => [a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]), y]

export function clipRing (ring, box = BOX) {
  let r = ring
  r = clipEdge(r, (p) => p[0] >= box.w, atX(box.w))
  r = clipEdge(r, (p) => p[0] <= box.e, atX(box.e))
  r = clipEdge(r, (p) => p[1] >= box.s, atY(box.s))
  r = clipEdge(r, (p) => p[1] <= box.n, atY(box.n))
  return r
}

/** Douglas-Peucker, iterative (the Eurasia ring is long). */
export function simplify (ring, tol = TOLERANCE) {
  if (ring.length <= MIN_POINTS) return ring
  const keep = new Uint8Array(ring.length)
  keep[0] = keep[ring.length - 1] = 1
  const stack = [[0, ring.length - 1]]
  while (stack.length) {
    const [i, j] = stack.pop()
    const [ax, ay] = ring[i]
    const [bx, by] = ring[j]
    const dx = bx - ax
    const dy = by - ay
    const len = Math.hypot(dx, dy)
    let far = -1
    let best = tol
    for (let k = i + 1; k < j; k++) {
      // A closed ring starts and ends on one point: measure from it, not from a line.
      const d = len
        ? Math.abs(dy * (ring[k][0] - ax) - dx * (ring[k][1] - ay)) / len
        : Math.hypot(ring[k][0] - ax, ring[k][1] - ay)
      if (d > best) { best = d; far = k }
    }
    if (far > 0) { keep[far] = 1; stack.push([i, far], [far, j]) }
  }
  return ring.filter((_, k) => keep[k])
}

const round = (v) => Math.round(v * 100) / 100

function rings (collection) {
  const out = []
  for (const feature of collection.features) {
    if ((feature.properties?.a ?? 0) < MIN_AREA) continue
    for (const ring of feature.geometry.coordinates) {
      const clipped = simplify(clipRing(ring))
      if (clipped.length < MIN_POINTS) continue
      out.push(clipped.flatMap(([x, y]) => [round(x), round(y)]))
    }
  }
  return out
}

const data = { bbox: [BOX.w, BOX.s, BOX.e, BOX.n], land: rings(read('land')), lakes: rings(read('lakes')) }
const file = `${ROOT}resources/js/caravan/board/coastlines.json`
writeFileSync(file, JSON.stringify(data) + '\n')
const points = [...data.land, ...data.lakes].reduce((n, r) => n + r.length / 2, 0)
process.stdout.write(`${file}: ${data.land.length} land rings, ${data.lakes.length} lakes, ${points} points, ${JSON.stringify(data).length} bytes\n`)
