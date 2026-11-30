import { describe, it, expect, vi } from 'vitest'
import { renderGallery } from '../gallery-scene.js'

/** A voyage stop panel has a Continue button pinned under its text; a long story scrolls above it. */
describe('gallery continue button', () => {
  it('shows the button under a scrolling text column and calls onContinue', () => {
    const el = document.createElement('div')
    const onContinue = vi.fn()
    renderGallery(el, { title: 'Hormuz', story: 'Long story '.repeat(200) }, { onContinue, continueLabel: 'Verder' })
    const btn = el.querySelector('[data-continue]')
    expect(btn.textContent).toBe('Verder')
    const scroll = el.querySelector('[data-text-scroll]')
    expect(scroll.style.overflowY).toBe('auto')
    expect(scroll.contains(btn)).toBe(false)
    expect(scroll.contains(el.querySelector('[data-field="story"]'))).toBe(true)
    btn.click()
    expect(onContinue).toHaveBeenCalledTimes(1)
  })

  it('has no button without onContinue (gallery scenes in the player)', () => {
    const el = document.createElement('div')
    renderGallery(el, { title: 'x' })
    expect(el.querySelector('[data-continue]')).toBeNull()
  })
})
