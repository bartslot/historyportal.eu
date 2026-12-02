import { describe, it, expect } from 'vitest'
import { boundsOf, makeProjection, spread, fanOut, ringPath } from '../geo.js'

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

  it('keeps points inside a box while parting them (a crowd at the map edge)', () => {
    const crowd = [{ x: -10, y: 50 }, { x: 5, y: 50 }, { x: 5, y: 52 }]
    const out = spread(crowd, 30, 200, { x0: 15, y0: 15, x1: 485, y1: 185 })
    for (const q of out) {
      expect(q.x).toBeGreaterThanOrEqual(15)
      expect(q.y).toBeGreaterThanOrEqual(15)
    }
    for (let i = 0; i < out.length; i++) {
      for (let j = i + 1; j < out.length; j++) expect(dist(out[i], out[j])).toBeGreaterThanOrEqual(29)
    }
  })

  it('parts two stops on the same spot and leaves far ones where they are', () => {
    const out = spread([{ x: 0, y: 0 }, { x: 0, y: 0 }, { x: 500, y: 0 }], 20)
    expect(dist(out[0], out[1])).toBeGreaterThanOrEqual(19.5)
    expect(out[2]).toEqual({ x: 500, y: 0 })
  })
})

describe('fanOut', () => {
  it('puts one team straight above its stop', () => {
    const [only] = fanOut(1, 30, 40)
    expect(only.x).toBeCloseTo(0, 5)
    expect(only.y).toBeCloseTo(-40, 5)
  })

  it('centres a partial ring on the top', () => {
    const [a, b] = fanOut(2, 30, 40)
    expect(a.x).toBeCloseTo(-b.x, 5)
    expect(a.y).toBeCloseTo(b.y, 5)
    expect(a.y).toBeLessThan(0)
  })

  it.each([1, 2, 5, 9, 15])('places %i tokens without any two overlapping', (count) => {
    const size = 32
    const out = fanOut(count, size, 36)
    expect(out).toHaveLength(count)
    for (let i = 0; i < out.length; i++) {
      for (let j = i + 1; j < out.length; j++) expect(dist(out[i], out[j])).toBeGreaterThanOrEqual(size)
      expect(Math.hypot(out[i].x, out[i].y)).toBeGreaterThanOrEqual(36 - 1e-6)   // clear of the stop icon
    }
  })

  it('keeps fifteen teams at the start within two rings', () => {
    const size = 32
    const out = fanOut(15, size, 36)
    const reach = Math.max(...out.map(p => Math.hypot(p.x, p.y)))
    expect(reach).toBeLessThanOrEqual(36 + 2 * (size + size * 0.12) + 1e-6)
  })
})

describe('ringPath', () => {
  it('draws a closed path through the projected points', () => {
    expect(ringPath([0, 0, 1, 0, 1, 1], (x, y) => [x * 10, y * 10])).toBe('M0.0 0.0L10.0 0.0L10.0 10.0Z')
    expect(ringPath([], (x, y) => [x, y])).toBe('')
  })
})
