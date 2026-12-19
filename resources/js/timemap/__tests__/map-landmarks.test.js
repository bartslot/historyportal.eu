import { describe, expect, it } from 'vitest'
import { LANDMARKS, RISE_FROM, RISE_TO, riseAt, standsIn, inkAt } from '../map-landmarks.js'

describe('map landmarks', () => {
  it('stand flat below the rise and full height past it', () => {
    expect(riseAt(RISE_FROM - 1)).toBe(0)
    expect(riseAt(RISE_FROM)).toBe(0)
    expect(riseAt((RISE_FROM + RISE_TO) / 2)).toBeCloseTo(0.5)
    expect(riseAt(RISE_TO)).toBe(1)
    expect(riseAt(17)).toBe(1)
  })

  it('ink firms up as the building grows on screen', () => {
    expect(inkAt(13)).toBeLessThan(inkAt(17))
  })

  it('the Colosseum stands only in the years its intact model is right for', () => {
    const c = LANDMARKS.find((l) => l.id === 'colosseum')
    expect(c).toBeTruthy()
    expect(standsIn(c, 50)).toBe(false)     // before Vespasian and Titus built it
    expect(standsIn(c, 80)).toBe(true)
    expect(standsIn(c, 1271)).toBe(true)
    expect(standsIn(c, 1600)).toBe(false)   // after the 1349 earthquake: needs a ruin model
  })

  it('every landmark has a model, a credit, a real place and a size', () => {
    for (const l of LANDMARKS) {
      expect(l.model).toMatch(/^\/timemap\/assets\/landmarks\/.+\.glb$/)
      expect(l.attribution).toBeTruthy()
      expect(Math.abs(l.lng)).toBeLessThanOrEqual(180)
      expect(Math.abs(l.lat)).toBeLessThanOrEqual(90)
      expect(l.length_m).toBeGreaterThan(0)
    }
  })
})
