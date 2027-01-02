import { describe, expect, it, vi } from 'vitest'
import { DECKS, cloudsAt, createCloudFlight, mistAt, shareAt, takeOff, whiteAt } from '../city/cloud-flight.js'

const at = (zoom, more = {}) => ({ zoom, x: 0.64, y: 0.41, bearing: 0, ...more })

describe('the clouds a flight goes through', () => {
  it('leaves the far map and the town clear', () => {
    for (const z of [2, 3.6, 16.5, 18]) { expect(cloudsAt(at(z), 1440, 800)).toEqual([]); expect(mistAt(z)).toBe(0) }
  })
  it('has clouds all the way between, and the whitest mist in the middle', () => {
    for (let z = 5; z <= 15; z += 0.25) expect(cloudsAt(at(z), 1440, 800).length, `zoom ${z}`).toBeGreaterThan(2)
    expect(mistAt(11.5)).toBeGreaterThan(0.9)
  })
  it('lets nothing appear or go at once', () => {
    for (let s = 0.05; s < 4; s *= 1.02) expect(Math.abs(shareAt(s * 1.02) - shareAt(s))).toBeLessThan(0.06)
    expect(shareAt(2 ** (3.6 - DECKS.from))).toBe(0)   // the far map at rest
    expect(whiteAt(2.3)).toBe(1)   // white before it thins out
  })
  it('brings a cloud nearer from the middle outward as the map zooms in, and keeps its place otherwise', () => {
    const a = cloudsAt(at(10), 1440, 800), b = cloudsAt(at(10.1), 1440, 800), k = 2 ** 0.1
    const p = a.find((c) => c.w > 300 && Math.abs(c.x - 720) < 300 && Math.abs(c.y - 400) < 200)
    expect(b.some((c) => Math.abs(c.x - (720 + (p.x - 720) * k)) < 0.5 && Math.abs(c.y - (400 + (p.y - 400) * k)) < 0.5 && Math.abs(c.w - p.w * k) < 0.5)).toBe(true)
    expect(cloudsAt(at(10), 1440, 800)).toEqual(a)
  })
  it('sets off and lands gently on the way up', () => {
    expect([takeOff(0), takeOff(1)]).toEqual([0, 1])
    expect(takeOff(0.01)).toBeLessThan(0.001); expect(1 - takeOff(0.99)).toBeLessThan(0.001)
    for (let t = 0; t < 1; t += 0.01) { const d = takeOff(t + 0.01) - takeOff(t); expect(d).toBeGreaterThan(0); expect(d).toBeLessThan(0.0134) }
  })
  it('stays within a number a school computer draws', () => {
    for (let z = 5; z <= 15.5; z += 0.25) expect(cloudsAt(at(z), 1920, 1080).length, `zoom ${z}`).toBeLessThan(260)
  })
  it('does nothing for who asked for less motion', () => {
    const map = { on: vi.fn() }
    createCloudFlight(map, { calm: true }).fly(() => true)
    expect(map.on).not.toHaveBeenCalled()
  })
})
