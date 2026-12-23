import { describe, expect, it, vi } from 'vitest'
import catalogue from '../landmarks.json'
import { LANDMARKS, ICON_PX, ICON_MIN_PX, iconPx, iconScale, metresPerPixel, standsIn, inkAt, farShare, FAR_FADE, flightLevel, flyOnPlan, isOffView, PLAN_WAIT_MS } from '../map-landmarks.js'

describe('map landmarks', () => {
  it('far out a landmark holds iconPx on screen; close up it is its real size', () => {
    const lat = 41.89
    for (const zoom of [3, 6, 10]) {
      const mpp = metresPerPixel(lat, zoom)
      expect((188 * iconScale(188, mpp, iconPx(zoom))) / mpp).toBeCloseTo(iconPx(zoom))
    }
    expect(iconScale(188, metresPerPixel(lat, 16), iconPx(16))).toBe(1)
    expect(iconScale(188, metresPerPixel(lat, 17), iconPx(17))).toBe(1)
  })

  it('far out the sign is about as big as the chart\'s mountain signs (Bart 12-21: it covered the coast at 90 px)', () => {
    expect(ICON_MIN_PX).toBeGreaterThanOrEqual(24)
    expect(ICON_PX).toBeLessThanOrEqual(44)
    const lat = 41.89
    let last = 0
    for (let zoom = 0; zoom <= 18; zoom += 0.25) {
      const px = (188 * iconScale(188, metresPerPixel(lat, zoom), iconPx(zoom))) / metresPerPixel(lat, zoom)
      expect(px).toBeGreaterThanOrEqual(last - 1e-9)   // it only ever grows as the map zooms in
      if (zoom <= 13) expect(px).toBeLessThanOrEqual(ICON_PX + 1e-9)
      last = px
    }
    expect(iconPx(6.5)).toBeGreaterThan(28)
    expect(iconPx(6.5)).toBeLessThan(36)
  })

  it('the far icon hands over to the building after both are the same size, and is gone before the city rises', () => {
    expect(farShare(FAR_FADE[0] - 0.01)).toBe(1)
    expect(farShare(FAR_FADE[1])).toBe(0)
    expect(FAR_FADE[1]).toBeLessThan(14.2)    // RISE_FROM: the houses grow out of the plan from there
    // real size reaches the sign's size inside the crossing
    const lat = 41.89
    const real = (z) => 188 / metresPerPixel(lat, z)
    expect(real(FAR_FADE[0])).toBeLessThan(iconPx(FAR_FADE[0]))
    expect(real(FAR_FADE[1])).toBeGreaterThan(iconPx(FAR_FADE[1]))
  })

  it('ink firms up as the building grows on screen', () => {
    expect(inkAt(ICON_PX)).toBeLessThan(inkAt(ICON_PX * 5))
  })

  it('the Colosseum stands from 80 AD on, in every later year (Rome is always shown)', () => {
    const c = LANDMARKS.find((l) => l.id === 'colosseum')
    expect(c).toBeTruthy()
    expect(standsIn(c, 50)).toBe(false)     // before Vespasian and Titus built it
    expect(standsIn(c, 80)).toBe(true)
    expect(standsIn(c, 1271)).toBe(true)
    expect(standsIn(c, 1600)).toBe(true)
    expect(standsIn(c, 2026)).toBe(true)
  })

  it('every landmark has a model, a credit, a real place and a size', () => {
    for (const l of LANDMARKS) {
      // a sign of a town laid out by scripts/city/cities is a few parts of our own; any other is a model, with its maker
      if (l.city_look?.parts) {
        expect(l.city_look.parts.length).toBeGreaterThan(0)
        expect(l.view?.center).toHaveLength(2)
      } else {
        expect(l.model).toMatch(/^\/timemap\/assets\/landmarks\/.+\.glb$/)
        expect(l.attribution).toBeTruthy()
      }
      expect(Math.abs(l.lng)).toBeLessThanOrEqual(180)
      expect(Math.abs(l.lat)).toBeLessThanOrEqual(90)
      expect(l.length_m).toBeGreaterThan(0)
    }
  })
})

describe('the first click on a town waits for its plan (Bart 12-23: it flew to the old high view)', () => {
  const plan = { views: { start: { center: [12.496, 41.889], zoom: 19.72, pitch: 77, bearing: 277.6, fov: 40 } } }
  const viewOf = (d) => d?.views?.start || null
  const later = (ms, v) => new Promise((r) => setTimeout(() => r(v), ms))

  it('a plan in within the wait: one flight, straight to its start view', async () => {
    const go = vi.fn(), retarget = vi.fn()
    const r = await flyOnPlan(later(5, plan), viewOf, { go, retarget, ms: 60 })
    expect(r).toBe('in-time')
    expect(go).toHaveBeenCalledTimes(1)
    expect(go).toHaveBeenCalledWith(plan.views.start)
    expect(retarget).not.toHaveBeenCalled()
  })

  it('a slow plan: the flight sets off at once, then turns to the start view when the plan comes in', async () => {
    const calls = []
    const go = (v) => calls.push(['go', v]), retarget = (v) => calls.push(['retarget', v])
    const done = flyOnPlan(later(120, plan), viewOf, { go, retarget, ms: 30 })
    await later(60)
    expect(calls).toEqual([['go', null]])   // under way before the plan is in
    expect(await done).toBe('retargeted')
    expect(calls).toEqual([['go', null], ['retarget', plan.views.start]])
  })

  it('a plan that fails or has no view: the flight goes on to the landmark, nothing to turn to', async () => {
    const go = vi.fn(), retarget = vi.fn()
    expect(await flyOnPlan(Promise.reject(new Error('404')), viewOf, { go, retarget, ms: 30 })).toBe('in-time')
    expect(go).toHaveBeenLastCalledWith(null)
    expect(await flyOnPlan(later(60, {}), viewOf, { go, retarget, ms: 10 })).toBe('no-view')
    expect(retarget).not.toHaveBeenCalled()
  })

  it('waits no longer than a moment, so the click still feels instant', () => {
    expect(PLAN_WAIT_MS).toBeGreaterThan(0)
    expect(PLAN_WAIT_MS).toBeLessThanOrEqual(300)
  })
})

describe('isOffView', () => {
  const view = { center: [51.6769, 32.6596], zoom: 18.2, pitch: 79.5, bearing: 168 }
  const at = (o = {}) => ({ center: { lng: 51.6769, lat: 32.6596 }, zoom: 18.2, pitch: 79.5, bearing: 168, ...o })

  it('lets a flight that landed on its view be', () => {
    expect(isOffView(at(), view)).toBe(false)
    expect(isOffView(at({ zoom: 18.25, pitch: 79, bearing: -192.3 }), view)).toBe(false)   // the same heading, a turn on
  })

  it('sees a flight that ended elsewhere, lower, flatter or turned', () => {
    expect(isOffView(at({ center: { lng: 51.6779, lat: 32.6596 } }), view)).toBe(true)
    expect(isOffView(at({ zoom: 17.6 }), view)).toBe(true)
    expect(isOffView(at({ pitch: 60 }), view)).toBe(true)
    expect(isOffView(at({ bearing: 150 }), view)).toBe(true)
  })
})

describe('the height of the view during a flight', () => {
  it('leaves at the old height and has the ground of the landing well before it lands', () => {
    expect(flightLevel(0, 1573, 0)).toBe(0);
    expect(flightLevel(0, 1573, 0.6)).toBe(1573);
    expect(flightLevel(0, 1573, 1)).toBe(1573);
  });
  it('starts over from where it is when the height comes late, and still arrives', () => {
    expect(flightLevel(300, 1573, 0.7, 0.7)).toBe(300);
    expect(flightLevel(300, 1573, 1, 0.7)).toBe(1573);
    expect(flightLevel(300, 1573, 1, 0.95)).toBe(1573);
  });
  it('every town knows the ground of its start view', () => {
    for (const c of catalogue.cities) expect(c.level, c.id).toBeGreaterThanOrEqual(0);
  });
});
