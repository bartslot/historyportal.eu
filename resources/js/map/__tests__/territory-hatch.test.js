import { describe, it, expect } from 'vitest'
import { hatchLines, HATCH_GAP } from '../territory-ink.js'

/**
 * The etched hatching glides with the ground instead of beating against it. Bart, 2026-12-19, on the map block:
 * "while moving they cause artifacts, moiré" (the etched hatching inside the territory).
 */
const at = (o) => hatchLines({ width: 800, height: 500, ox: 100, oy: 200, zoom: 4.3, ratio: 1, ...o })
const visible = (lines) => lines.filter((l) => l.alpha > 0.4).map((l) => Math.round((l.x0 + l.y0) * 100) / 100)

describe('hatchLines', () => {
  it('moves with a pan by the same fraction of a pixel, and keeps each line\'s look', () => {
    const before = at()
    const after = at({ ox: 100.37, oy: 200 })
    const shifted = before.map((l) => l.x0 + l.y0 + 0.37)
    expect(after.map((l) => l.x0 + l.y0)).toEqual(shifted.map((c, i) => expect.closeTo(c, 6)).slice(0, after.length))
    expect(after.map((l) => l.width).slice(1, 20)).toEqual(before.map((l) => l.width).slice(1, 20))
  })

  it('keeps its dashes where they are on the ground', () => {
    // A pan along the lines: every line stays put, and its dashes slide along it with the ground.
    const before = at()
    const after = at({ ox: 100.6, oy: 199.4 })
    const shift = 0.6 * Math.SQRT2
    after.forEach((l, i) => {
      const period = l.dash.reduce((s, v) => s + v, 0)
      expect(l.x0 + l.y0).toBeCloseTo(before[i].x0 + before[i].y0, 6)
      expect((((before[i].offset - shift) % period) + period) % period).toBeCloseTo(l.offset, 6)
    })
  })

  it('spaces its lines by the gap, growing with the zoom inside a level', () => {
    const lines = at({ zoom: 4 })
    const steps = lines.slice(1).map((l, i) => (l.x0 + l.y0) - (lines[i].x0 + lines[i].y0))
    expect(Math.min(...steps)).toBeCloseTo(HATCH_GAP * 2, 6)   // at a level's start only every other line shows
    const half = hatchLines({ width: 800, height: 500, ox: 100, oy: 200, zoom: 4.5, ratio: 1 })
    const gaps = half.slice(1).map((l, i) => (l.x0 + l.y0) - (half[i].x0 + half[i].y0))
    expect(Math.min(...gaps)).toBeCloseTo(HATCH_GAP * Math.SQRT2, 6)
  })

  it('passes a zoom level without a jump: the lines just before it are the lines just after', () => {
    const before = visible(hatchLines({ width: 800, height: 500, ox: 100, oy: 200, zoom: 4.99999, ratio: 1 }))
    const after = visible(hatchLines({ width: 800, height: 500, ox: 100, oy: 200, zoom: 5.0, ratio: 1 }))
    expect(after).toEqual(before.map((c) => expect.closeTo(c, 1)))
  })

  it('fades the new lines in over a level', () => {
    const lines = hatchLines({ width: 800, height: 500, ox: 0, oy: 0, zoom: 3.25, ratio: 1 })
    const faint = lines.filter((l) => l.alpha < 0.3)
    expect(faint.length).toBeGreaterThan(lines.length / 3)
  })
})
