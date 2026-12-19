import { describe, expect, it } from 'vitest'
import { LANDMARKS, ICON_PX, iconScale, metresPerPixel, standsIn, inkAt } from '../map-landmarks.js'

describe('map landmarks', () => {
  it('far out a landmark holds ICON_PX on screen; close up it is its real size', () => {
    const lat = 41.89
    for (const zoom of [3, 6, 10]) {
      const mpp = metresPerPixel(lat, zoom)
      expect((188 * iconScale(188, mpp)) / mpp).toBeCloseTo(ICON_PX)
    }
    expect(iconScale(188, metresPerPixel(lat, 16))).toBe(1)
    expect(iconScale(188, metresPerPixel(lat, 17))).toBe(1)
  })

  it('ink firms up as the building grows on screen', () => {
    expect(inkAt(ICON_PX)).toBeLessThan(inkAt(ICON_PX * 5))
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
