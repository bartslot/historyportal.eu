import { describe, it, expect } from 'vitest'
import { TeamHud, hudAt } from '../TeamHud.js'

// A team's health and silver over the stage (Figma LearningPortal_2D_assets 1006:42): hearts top
// right, a silver badge bottom right. A scene sets them in config.hud and changes them on the voice.
const hud = { health: 5, silver: 40, steps: [{ at: 4, silver: 30 }, { at: 9, health: 4 }] }

describe('hudAt', () => {
  it('starts from the scene values', () => {
    expect(hudAt(hud, 0)).toEqual({ health: 5, max: 5, silver: 40 })
  })

  it('applies every step the voice has reached, and only those', () => {
    expect(hudAt(hud, 5)).toEqual({ health: 5, max: 5, silver: 30 })
    expect(hudAt(hud, 9)).toEqual({ health: 4, max: 5, silver: 30 })
  })

  it('keeps health inside 0..max and silver at 0 or more', () => {
    expect(hudAt({ health: 9, silver: -3 }, 0)).toEqual({ health: 5, max: 5, silver: 0 })
  })

  it('is nothing without a hud', () => {
    expect(hudAt(null, 3)).toBeNull()
    expect(hudAt({ steps: [] }, 3)).toBeNull()
  })

  it('leaves silver out when the scene only explains health', () => {
    expect(hudAt({ health: 5, steps: [{ at: 2, health: 4 }] }, 3)).toEqual({ health: 4, max: 5, silver: null })
  })
})

describe('TeamHud', () => {
  it('draws one heart per health point, full then empty, and the silver', () => {
    const host = document.createElement('div')
    const view = new TeamHud(host)
    view.set(hud)
    view.setTime(9)

    const hearts = [...host.querySelectorAll('[data-heart]')].map(h => h.dataset.heart)
    expect(hearts).toEqual(['full', 'full', 'full', 'full', 'empty'])
    expect(host.querySelector('[data-silver]').textContent).toBe('30')
    expect(host.style.display).toBe('')
  })

  it('draws only the hearts when the scene sets no silver', () => {
    const host = document.createElement('div')
    new TeamHud(host).set({ health: 2 })

    expect(host.querySelectorAll('[data-heart="full"]')).toHaveLength(2)
    expect(host.querySelector('[data-silver]')).toBeNull()
  })

  it('keeps the design\'s corner distances in the player, and shrinks them with the stage in the editor', () => {
    const at = (opts) => {
      const host = document.createElement('div')
      Object.defineProperty(host, 'clientWidth', { value: 767.25 })   // 0.75 of the design's 1023 px
      new TeamHud(host, opts).set(hud)
      const hearts = host.querySelector('[data-hud-hearts]').style
      const badge = host.querySelector('[data-hud-silver]').style
      return { scale: hearts.scale, top: hearts.top, right: hearts.right, bottom: badge.bottom }
    }
    expect(at()).toEqual({ scale: '0.75', top: '46px', right: '63px', bottom: '105px' })
    expect(at({ scaleOffsets: true })).toEqual({ scale: '0.75', top: '34.5px', right: '47.25px', bottom: '78.75px' })
  })

  it('hides itself on a scene without a hud', () => {
    const host = document.createElement('div')
    const view = new TeamHud(host)
    view.set(hud)
    view.set(null)

    expect(host.style.display).toBe('none')
    expect(host.children).toHaveLength(0)
  })
})
