import { describe, it, expect } from 'vitest'
import { stopButtonOn, stopHasContent, stopPanelMs, STOP_PANEL_MIN_MS } from '../stop-button.js'

/** Bart, 2026-11-23: an empty stop kept a button the class could click. */
describe('voyage stop button', () => {
  it('is off for an empty stop, even with a title', () => {
    expect(stopButtonOn(null)).toBe(false)
    expect(stopButtonOn({ title: 'Hormuz', date_label: '', story: '  ', images: [] })).toBe(false)
  })

  it('is on once the stop has a story or a picture', () => {
    expect(stopButtonOn({ story: 'Schepen zonder spijkers.' })).toBe(true)
    expect(stopButtonOn({ images: [{ url: '/a.jpg' }] })).toBe(true)
    expect(stopButtonOn({ images: ['/a.jpg'] })).toBe(true)
    expect(stopButtonOn({}, ['/pin.jpg'])).toBe(true)
    expect(stopHasContent({ images: [{ url: '' }] })).toBe(false)
  })

  it('follows the teacher switch either way', () => {
    expect(stopButtonOn({ story: 'Iets', button: false })).toBe(false)
    expect(stopButtonOn({ title: 'Hormuz', button: true })).toBe(true)
  })
})

describe('stopPanelMs', () => {
  it('stays at least 10 s', () => {
    expect(stopPanelMs({})).toBe(STOP_PANEL_MIN_MS)
    expect(stopPanelMs(null)).toBe(STOP_PANEL_MIN_MS)
  })

  it('shows every picture once', () => {
    expect(stopPanelMs({ images: Array(4).fill({ url: 'a.webp' }) })).toBe(21000)
  })

  it('leaves time to read the story', () => {
    expect(stopPanelMs({ story: Array(100).fill('woord').join(' ') })).toBe(32000)
  })
})
