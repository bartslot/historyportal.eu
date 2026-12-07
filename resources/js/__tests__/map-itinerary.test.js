import { describe, it, expect } from 'vitest'
import { itinerarySchedule, stopsBox, ITINERARY_TIMING, renderItineraryPins } from '../map-itinerary.js'

/**
 * The itinerary tour is paced by the narration. Everything that can go wrong with it is arithmetic:
 * a camera that arrives at Chang'an while the narrator is still on Venice teaches the class the
 * wrong city, and one that never reaches the last stop before the scene ends simply loses it.
 */
describe('itinerarySchedule', () => {
  it('gives every stop a turn, in order, starting after the opening overview', () => {
    const s = itinerarySchedule(4, 40000)

    expect(s).toHaveLength(4)
    expect(s.map((x) => x.index)).toEqual([0, 1, 2, 3])
    expect(s[0].departAt).toBe(ITINERARY_TIMING.overviewMs)
    // Strictly increasing: nobody visits two cities at once.
    for (let i = 1; i < s.length; i++) {
      expect(s[i].departAt).toBeGreaterThan(s[i - 1].departAt)
      expect(s[i].arriveAt).toBeGreaterThan(s[i].departAt)
    }
  })

  it('lands the last stop inside the narration, not after it', () => {
    // The Marco Polo scene: four cities, and a script that runs about 55 seconds.
    const s = itinerarySchedule(4, 55000)

    expect(s[s.length - 1].arriveAt).toBeLessThan(55000)
  })

  it('shrinks the beats rather than dropping stops when the script is short', () => {
    // Six cities in twenty seconds cannot have 2.2s of flight and 1.8s of hold each.
    const s = itinerarySchedule(6, 20000)

    expect(s).toHaveLength(6)
    expect(s[s.length - 1].arriveAt).toBeLessThanOrEqual(20000)
    const flight = s[0].arriveAt - s[0].departAt
    expect(flight).toBeLessThan(ITINERARY_TIMING.flyMs)
    expect(flight).toBeGreaterThanOrEqual(ITINERARY_TIMING.minFlyMs)
  })

  it('never stretches a flight to fill a long silence — it holds instead', () => {
    // Two cities in three minutes. A camera drifting for ninety seconds between them reads as
    // broken; the slack has to become time spent LOOKING at each city.
    const s = itinerarySchedule(2, 180000)

    const flight = s[0].arriveAt - s[0].departAt
    expect(flight).toBeLessThanOrEqual(ITINERARY_TIMING.flyMs)

    const gapBetweenArrivals = s[1].departAt - s[0].arriveAt
    expect(gapBetweenArrivals).toBeGreaterThan(ITINERARY_TIMING.holdMs)
  })

  it('falls back to its natural length when there is no narration to pace against', () => {
    const s = itinerarySchedule(3, null)

    expect(s).toHaveLength(3)
    expect(s[0].arriveAt - s[0].departAt).toBe(ITINERARY_TIMING.flyMs)
  })

  it('has nothing to schedule for a scene with no cities', () => {
    expect(itinerarySchedule(0, 30000)).toEqual([])
  })
})

describe('stopsBox', () => {
  it('spans every stop', () => {
    // Venice → Chang'an, the Silk Road scene.
    const box = stopsBox([
      { lng: 12.34, lat: 45.44 },
      { lng: 28.98, lat: 41.01 },
      { lng: 66.98, lat: 39.65 },
      { lng: 108.94, lat: 34.34 },
    ])

    expect(box).toEqual({ minX: 12.34, minY: 34.34, maxX: 108.94, maxY: 45.44 })
  })

  it('ignores a stop with no usable coordinates instead of poisoning the box', () => {
    const box = stopsBox([
      { lng: 12.34, lat: 45.44 },
      { lng: null, lat: undefined },
      { lng: 'nowhere', lat: 'nowhere' },
      { lng: 28.98, lat: 41.01 },
    ])

    expect(box).toEqual({ minX: 12.34, minY: 41.01, maxX: 28.98, maxY: 45.44 })
  })

  it('is null when there is nothing to frame', () => {
    expect(stopsBox([])).toBeNull()
    expect(stopsBox(null)).toBeNull()
  })
})

/**
 * The voyage overview's stops wear the comic stop look (Bart 2026-11-30): an inked ring on the exact spot, numbered
 * when the stop is a landfall, and the name hand-lettered beside it. The map block keeps its pill.
 */
describe('renderItineraryPins', () => {
  const fakeMap = (width = 1000) => {
    const handlers = {}
    return {
      project: ([lng, lat]) => ({ x: lng * 10, y: lat * 10 }),
      unproject: ([x, y]) => ({ lng: x / 10, lat: y / 10 }),
      on: (ev, fn) => { handlers[ev] = fn },
      off: () => {},
      getContainer: () => ({ clientWidth: width, getBoundingClientRect: () => ({ left: 0, top: 0 }) }),
      move: () => handlers.move?.(),
    }
  }

  it('draws a ring on the point, the number in it, and the name as text beside it', () => {
    const host = document.createElement('div')
    renderItineraryPins(fakeMap(), host, [
      { lng: 12, lat: 45, name: 'Venice', number: null },
      { lng: 35, lat: 33, name: '<b>Acre</b>', number: 1 },
    ])

    const pins = host.querySelectorAll('[data-stop-pin]')
    expect(pins).toHaveLength(2)
    expect(pins[0].className).toBe('lp-stop-pin')
    expect(pins[0].querySelector('[data-number]')).toBeNull()
    expect(pins[1].classList.contains('is-numbered')).toBe(true)
    expect(pins[1].querySelector('[data-number]').textContent).toBe('1')
    // Teacher text stays text.
    expect(pins[1].querySelector('.lp-stop-pin-name').textContent).toBe('<b>Acre</b>')
    expect(pins[1].querySelector('b')).toBeNull()
    // Centred on its point: the pin's box sits exactly at the projected place.
    expect(pins[1].style.left).toBe('350px')
    expect(pins[1].style.top).toBe('330px')
  })

  it('puts the name on the left near the right edge of the frame', () => {
    const host = document.createElement('div')
    renderItineraryPins(fakeMap(1000), host, [
      { lng: 10, lat: 10, name: 'West', number: 1 },
      { lng: 90, lat: 10, name: 'East', number: 2 },
    ])
    const [west, east] = host.querySelectorAll('[data-stop-pin]')
    expect(west.classList.contains('is-left')).toBe(false)
    expect(east.classList.contains('is-left')).toBe(true)
  })

  it('starts hidden for a reveal and keeps the ring centred when highlighted', () => {
    const host = document.createElement('div')
    const pins = renderItineraryPins(fakeMap(), host, [{ lng: 1, lat: 1, name: 'A', number: 1 }], { hidden: true })
    const pin = host.querySelector('[data-stop-pin]')
    expect(pin.style.opacity).toBe('0')
    pin.animate = () => ({})
    pins.reveal(0)
    expect(pin.style.opacity).toBe('1')
    pins.highlight(0)
    expect(pin.querySelector('[data-number]').style.transform).toBe('translate(-50%, -50%) scale(1.35)')
  })

  it('gives a place reached twice one ring, adding its numbers as the route gets there', () => {
    const host = document.createElement('div')
    const pins = renderItineraryPins(fakeMap(), host, [
      { lng: 12, lat: 45, name: 'Venice', number: null },
      { lng: 56, lat: 27, name: 'Hormuz', number: 4 },
      { lng: 70, lat: 37, name: 'Pamir', number: 5 },
      { lng: 56, lat: 27, name: 'Hormuz', number: 11 },
      { lng: 12, lat: 45, name: 'Venice', number: 14 },
    ], { hidden: true })
    const els = host.querySelectorAll('[data-stop-pin]')
    expect(els).toHaveLength(3)
    els.forEach((el) => { el.animate = () => ({}) })
    const hormuz = els[1]
    expect(hormuz.querySelectorAll('[data-name]')).toHaveLength(1)
    pins.reveal(1)
    expect(hormuz.querySelector('[data-number]').textContent).toBe('4')
    pins.reveal(3)
    expect(hormuz.querySelector('[data-number]').textContent).toBe('4 · 11')
    expect(hormuz.classList.contains('is-multi')).toBe(true)
    // The home port is a plain dot until the voyage comes back to it.
    pins.reveal(0)
    expect(els[0].querySelector('[data-number]')).toBeNull()
    pins.reveal(4)
    expect(els[0].querySelector('[data-number]').textContent).toBe('14')
    pins.destroy()
    expect(host.children).toHaveLength(0)
  })

  it('shows exactly the stops a scrubbed timeline has reached, back and forth', () => {
    const host = document.createElement('div')
    const pins = renderItineraryPins(fakeMap(), host, [
      { lng: 12, lat: 45, name: 'Venice', number: null },
      { lng: 56, lat: 27, name: 'Hormuz', number: 4 },
      { lng: 70, lat: 37, name: 'Pamir', number: 5 },
      { lng: 56, lat: 27, name: 'Hormuz', number: 11 },
    ])
    const els = host.querySelectorAll('[data-stop-pin]')
    pins.showOnly(new Set([0, 1, 3]))
    expect(els[1].querySelector('[data-number]').textContent).toBe('4 · 11')
    expect(els[2].style.opacity).toBe('0')
    pins.showOnly(new Set([0, 1]))
    expect(els[1].querySelector('[data-number]').textContent).toBe('4')
    pins.showOnly(new Set([0]))
    expect(els[1].style.opacity).toBe('0')
    pins.revealAll()
    expect(els[2].style.opacity).toBe('1')
    expect(els[1].querySelector('[data-number]').textContent).toBe('4 · 11')
  })

  it('never draws the old white pill', () => {
    const host = document.createElement('div')
    renderItineraryPins(fakeMap(), host, [{ lng: 1, lat: 1, name: 'A', number: 1 }])
    expect(host.querySelector('[data-stop-pin]')).not.toBeNull()
    expect(host.querySelector('[data-name]').style.borderRadius).toBe('')
  })
})
