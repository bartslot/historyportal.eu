import { describe, it, expect, beforeEach } from 'vitest'
import '../editor-hud.js'

// The editor's stage shows the team's hearts and silver (config.hud) at the timeline's playhead, as the
// player does at the voice's clock. step3 puts the hud on window.__objScene and fires objscene-changed.
const shop = { health: 5, silver: 40, steps: [{ at: 2.4, silver: 34 }, { at: 4, silver: 30 }] }

const load = (sceneId, hud, { title = false } = {}) => {
  window.__objScene = { sceneId, hud }
  window.__stageOnTitle = title
  window.dispatchEvent(new CustomEvent('objscene-changed'))
}
const host = () => document.querySelector('[data-editor-hud]')
const silver = () => host()?.querySelector('[data-silver]')?.textContent ?? null
const hearts = () => host()?.querySelectorAll('[data-heart="full"]').length ?? 0

describe('editor hud', () => {
  beforeEach(() => {
    document.body.innerHTML = '<div id="lesson-canvas-root"></div>'
    load(null, null)
  })

  it('draws the scene hud on the stage and follows the playhead', () => {
    load(1, shop)
    expect(host().parentElement.id).toBe('lesson-canvas-root')
    expect(hearts()).toBe(5)
    expect(silver()).toBe('40')

    window.__teamHud.time(4.2)
    expect(silver()).toBe('30')
  })

  it('keeps the playhead when the poll loads the same scene again', () => {
    load(1, shop)
    window.__teamHud.time(3)
    load(1, shop)
    expect(silver()).toBe('34')
  })

  it('starts a new scene at its own start', () => {
    load(1, shop)
    window.__teamHud.time(4.2)
    load(2, { health: 3, steps: [{ at: 2, health: 5 }] })
    expect(hearts()).toBe(3)
    expect(silver()).toBeNull()
  })

  it('shows nothing on the title screen or on a scene without a hud', () => {
    load(1, shop)
    load(1, shop, { title: true })
    expect(host().style.display).toBe('none')

    load(1, shop)
    expect(host().style.display).toBe('')
    load(3, null)
    expect(host().style.display).toBe('none')
  })
})
