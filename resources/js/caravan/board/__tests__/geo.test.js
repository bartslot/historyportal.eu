import { describe, it, expect } from 'vitest'
import { boundsOf, makeProjection, spread, placeTokens, ringPath, roomiest } from '../geo.js'

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)

describe('makeProjection', () => {
  const bounds = { w: 39.42, e: 80.85, s: 42.33, n: 47.47 }

  it('fits the route inside the panel, centred, with west on the left and north on top', () => {
    const project = makeProjection(bounds, 900, 600, 40)
    const [wx, wy] = project(bounds.w, bounds.n)
    const [ex, ey] = project(bounds.e, bounds.s)
    expect(wx).toBeCloseTo(40, 5)          // the width binds: a 45-degree strip is long
    expect(ex).toBeCloseTo(860, 5)
    expect(wy).toBeLessThan(ey)            // north is up
    expect((wy + ey) / 2).toBeCloseTo(300, 5)
  })

  it('shrinks longitude by the cosine of the middle latitude', () => {
    const project = makeProjection({ w: 0, e: 10, s: 59, n: 61 }, 1000, 1000)
    const [x0] = project(0, 60)
    const [x1, y1] = project(10, 60)
    const [, y2] = project(10, 61)
    // one degree east is half a degree north at 60 degrees
    expect((x1 - x0) / 10 / (y1 - y2)).toBeCloseTo(0.5, 2)
  })

  it('reads the box around the stops', () => {
    expect(boundsOf([{ lng: 39.42, lat: 47.11 }, { lng: 80.85, lat: 44.05 }])).toEqual({ w: 39.42, e: 80.85, s: 44.05, n: 47.11 })
  })
})

describe('spread', () => {
  it('pushes crowded stops apart to the minimum distance and leaves the input alone', () => {
    const input = [{ x: 100, y: 100 }, { x: 109, y: 103 }, { x: 104, y: 80 }]   // astrakhan, volga, saray
    const out = spread(input, 36)
    for (let i = 0; i < out.length; i++) {
      for (let j = i + 1; j < out.length; j++) expect(dist(out[i], out[j])).toBeGreaterThanOrEqual(35.5)
    }
    expect(input[1]).toEqual({ x: 109, y: 103 })
  })

  it('parts two stops on the same spot and leaves far ones where they are', () => {
    const out = spread([{ x: 0, y: 0 }, { x: 0, y: 0 }, { x: 500, y: 0 }], 20)
    expect(dist(out[0], out[1])).toBeGreaterThanOrEqual(19.5)
    expect(out[2]).toEqual({ x: 500, y: 0 })
  })

})

describe('placeTokens', () => {
  const size = 32
  const apart = (pts) => pts.every((p, i) => pts.every((q, j) => i === j || dist(p, q) >= size + 2 - 1e-6))

  it('puts one team on its stop\'s chosen side, straight up by default', () => {
    const [[up]] = placeTokens([{ x: 200, y: 200, count: 1, r0: 40 }], size)
    expect(up.x).toBeCloseTo(200, 5)
    expect(up.y).toBeCloseTo(160, 5)
    const [[right]] = placeTokens([{ x: 200, y: 200, count: 1, r0: 40, angle: 0 }], size)
    expect(right.x).toBeCloseTo(240, 5)
  })

  it.each([1, 2, 5, 9, 15])('places %i tokens of one stop without any two overlapping', (count) => {
    const [out] = placeTokens([{ x: 300, y: 300, count, r0: 36 }], size)
    expect(out).toHaveLength(count)
    expect(apart(out)).toBe(true)
    for (const p of out) expect(dist(p, { x: 300, y: 300 })).toBeGreaterThanOrEqual(36 - 1e-6)
  })

  it('keeps fifteen teams at a stop by the map edge inside the box (all of Tana at the start)', () => {
    const box = { x0: 23, y0: 23, x1: 777, y1: 377 }
    const [out] = placeTokens([{ x: 40, y: 120, count: 15, r0: 36 }], size, { box })
    expect(apart(out)).toBe(true)
    for (const p of out) {
      expect(p.x).toBeGreaterThanOrEqual(box.x0)
      expect(p.y).toBeGreaterThanOrEqual(box.y0)
    }
  })

  it('never puts a token on another stop or a city name', () => {
    // The Volga ferry with Saray just above it and Saray's name to its left (tester 12-02).
    const fixed = [{ x: 100, y: 60, r: 18 }, { x: 70, y: 60, r: 12 }, { x: 55, y: 60, r: 12 }]
    const out = placeTokens([{ x: 100, y: 100, count: 4, r0: 30 }, { x: 100, y: 60, count: 3, r0: 36 }], size, { fixed })
    const all = out.flat()
    expect(apart(all)).toBe(true)
    for (const p of all) for (const f of fixed) expect(dist(p, f)).toBeGreaterThanOrEqual(f.r + size / 2 - 1e-6)
  })

  it('keeps every token nearer its own stop than any other (Astrakhan\'s teams not by Saray)', () => {
    const homes = [{ x: 100, y: 100 }, { x: 132, y: 104 }, { x: 128, y: 70 }]   // volga, astrakhan, saray
    const groups = [{ ...homes[0], count: 3, r0: 30 }, { ...homes[1], count: 5, r0: 34 }, { ...homes[2], count: 2, r0: 34 }]
    const out = placeTokens(groups, size, { homes })
    expect(apart(out.flat())).toBe(true)
    out.forEach((spots, g) => spots.forEach((p) => {
      const mine = dist(p, homes[g])
      for (const h of homes) expect(dist(p, h)).toBeGreaterThanOrEqual(mine - 1e-6)
    }))
  })

  it('keeps tokens off the roads while there is room further out', () => {
    const road = { x: 100, y: 100, r: 35 }   // soft: covers the first two rings
    const [[p]] = placeTokens([{ x: 100, y: 100, count: 1, r0: 30 }], size, { soft: [road] })
    expect(dist(p, road)).toBeGreaterThanOrEqual(road.r + size / 2 - 1e-6)
  })

  it('on a full map lets a road give way before a name (tester 12-03: a token under "Saray")', () => {
    const name = { x: 100, y: 60, r: 14 }   // fixed: the name right above the stop
    const roads = [{ x: 100, y: 100, r: 500 }]   // soft: no spot anywhere is off a road
    const [out] = placeTokens([{ x: 100, y: 100, count: 3, r0: 30 }], size, { fixed: [name], soft: roads })
    expect(apart(out)).toBe(true)
    for (const p of out) expect(dist(p, name)).toBeGreaterThanOrEqual(name.r + size / 2 - 1e-6)
    expect(dist(out[0], { x: 100, y: 100 })).toBeCloseTo(30, 5)   // the nearest such spot, not far away
  })

  it('lands the same teams on the same spots every time', () => {
    const groups = [{ x: 100, y: 100, count: 3, r0: 30 }, { x: 160, y: 100, count: 2, r0: 30 }]
    expect(placeTokens(groups, size)).toEqual(placeTokens(groups, size))
  })
})

describe('ringPath', () => {
  it('draws a closed path through the projected points', () => {
    expect(ringPath([0, 0, 1, 0, 1, 1], (x, y) => [x * 10, y * 10])).toBe('M0.0 0.0L10.0 0.0L10.0 10.0Z')
    expect(ringPath([], (x, y) => [x, y])).toBe('')
  })
})

describe('roomiest', () => {
  it('points up when nothing is near, and away from a crowded side', () => {
    expect(roomiest({ x: 0, y: 0 }, [], 100)).toBeCloseTo(-Math.PI / 2)
    // A neighbour straight above (Saray over the Volga ferry): the fan opens downwards.
    const a = roomiest({ x: 0, y: 0 }, [{ x: 0, y: -20 }], 100)
    expect(Math.sin(a)).toBeGreaterThan(0)
  })
})
