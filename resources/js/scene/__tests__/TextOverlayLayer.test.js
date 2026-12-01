import { describe, it, expect, vi } from 'vitest'
import { TextOverlayLayer, sizeCss } from '../TextOverlayLayer.js'

const host = () => document.createElement('div')

describe('TextOverlayLayer (readonly / player)', () => {
  it('renders label text as plain text, never as markup', () => {
    const el = host()
    const layer = new TextOverlayLayer(el)
    layer.setTexts([{ id: 'a', text: '<img src=x onerror=alert(1)>', x: 10, y: 10 }])

    const node = el.querySelector('[data-text-id="a"]')
    expect(node.textContent).toBe('<img src=x onerror=alert(1)>')
    expect(node.querySelector('img')).toBeNull()
  })

  it('renders a URL text as a link chip labelled with the hostname', () => {
    const el = host()
    const layer = new TextOverlayLayer(el)
    layer.setTexts([{ id: 'a', text: 'https://www.wikipedia.org/wiki/Napoleon', x: 10, y: 10 }])

    const chip = el.querySelector('[data-text-id="a"] button')
    expect(chip).not.toBeNull()
    expect(chip.textContent).toContain('wikipedia.org')
    expect(chip.textContent).not.toContain('https://')
  })

  // NOTE: jsdom drops clamp() font-size declarations, so size is asserted indirectly
  // through the font-weight that travels with each font entry.
  it('falls back to the default font for unknown keys', () => {
    const el = host()
    const layer = new TextOverlayLayer(el)
    layer.setTexts([{ id: 'a', text: 'Rome', x: 10, y: 10, font: 'wingdings', size: 'gigantic' }])

    const node = el.querySelector('[data-text-id="a"]')
    expect(node.style.fontFamily).toContain('Inter')
    expect(node.style.fontWeight).toBe('600') // sans default
  })

  it('applies the requested font when valid', () => {
    const el = host()
    const layer = new TextOverlayLayer(el)
    layer.setTexts([{ id: 'a', text: 'Rome', x: 10, y: 10, font: 'cinzel', size: 'xl' }])

    const node = el.querySelector('[data-text-id="a"]')
    expect(node.style.fontFamily).toContain('Cinzel')
    expect(node.style.fontWeight).toBe('700')
  })

  it('drops malformed rows instead of crashing', () => {
    const el = host()
    const layer = new TextOverlayLayer(el)
    layer.setTexts([null, 42, { id: 'x' }, { id: 'a', text: 'kept', x: 1, y: 1 }])

    expect(el.children.length).toBe(1)
    expect(el.textContent).toBe('kept')
  })
})

describe('TextOverlayLayer map pinning', () => {
  const projector = (result) => ({ project: vi.fn(() => result), unproject: vi.fn() })

  it('repositions map-anchored labels through the projector on refresh', () => {
    const el = host()
    const layer = new TextOverlayLayer(el)
    layer.setTexts([
      { id: 'pinned', text: 'Rome', x: 10, y: 10, anchor: 'map', lng: 12.5, lat: 41.9 },
      { id: 'stuck', text: 'Title', x: 20, y: 20, anchor: 'screen' },
    ])
    layer.setProjector(projector({ x: 55, y: 66 }))

    const pinned = el.querySelector('[data-text-id="pinned"]')
    const stuck = el.querySelector('[data-text-id="stuck"]')
    expect(pinned.style.left).toBe('55%')
    expect(pinned.style.top).toBe('66%')
    expect(stuck.style.left).toBe('20%')
    expect(stuck.style.top).toBe('20%')
  })

  it('keeps the stored screen position when the projector returns null (off-view)', () => {
    const el = host()
    const layer = new TextOverlayLayer(el)
    layer.setTexts([{ id: 'a', text: 'Rome', x: 10, y: 10, anchor: 'map', lng: 12.5, lat: 41.9 }])
    layer.setProjector(projector(null))

    const node = el.querySelector('[data-text-id="a"]')
    expect(node.style.left).toBe('10%')
    expect(node.style.top).toBe('10%')
  })

  it('ignores map-anchored labels with non-finite coordinates', () => {
    const el = host()
    const layer = new TextOverlayLayer(el)
    const proj = projector({ x: 99, y: 99 })
    layer.setTexts([{ id: 'a', text: 'Rome', x: 10, y: 10, anchor: 'map', lng: 'east', lat: null }])
    layer.setProjector(proj)

    expect(proj.project).not.toHaveBeenCalled()
    expect(el.querySelector('[data-text-id="a"]').style.left).toBe('10%')
  })

  it('does nothing on refresh without a projector (labels fall back to x/y)', () => {
    const el = host()
    const layer = new TextOverlayLayer(el)
    layer.setTexts([{ id: 'a', text: 'Rome', x: 30, y: 40, anchor: 'map', lng: 12.5, lat: 41.9 }])
    layer.refreshPositions()

    const node = el.querySelector('[data-text-id="a"]')
    expect(node.style.left).toBe('30%')
    expect(node.style.top).toBe('40%')
  })
})

describe('TextOverlayLayer editor selection', () => {
  it('keeps text formatting controls in the Format panel while content stays editable on canvas', () => {
    const el = host()
    const layer = new TextOverlayLayer(el, { editable: true })
    const selected = vi.fn()
    const listener = (event) => selected(event.detail.id)
    window.addEventListener('scene-object-selected', listener)

    layer.setTexts([{ id: 'title', text: 'Rome', x: 10, y: 10 }])
    layer.select('title')

    expect(selected).toHaveBeenCalledWith('title')
    expect(el.querySelector('[data-text-id="title"] > div')?.contentEditable).toBe('true')
    expect(el.querySelector('[data-text-id="title"] button')).toBeNull()

    window.removeEventListener('scene-object-selected', listener)
  })

  it('applies an inspector patch without emitting a duplicate save', () => {
    const onChange = vi.fn()
    const el = host()
    const layer = new TextOverlayLayer(el, { editable: true, onChange })
    layer.setTexts([{ id: 'title', text: 'Rome', x: 10, y: 10 }])

    layer.patch('title', { font: 'cinzel', size: 'xl' })

    expect(layer._texts[0]).toMatchObject({ font: 'cinzel', size: 'xl' })
    expect(onChange).not.toHaveBeenCalled()
  })

  it('names a new Title and Text box in the interface language (pair test 2026-10-24)', () => {
    window.__lpLang = { Title: 'Titel', Text: 'Tekst' }
    const el = host()
    const layer = new TextOverlayLayer(el, { editable: true })
    layer.setTexts([])
    layer.addText()
    layer.addText()
    expect(layer._texts.map(t => t.text)).toEqual(['Titel', 'Tekst'])
    delete window.__lpLang
  })
})

// Bart 2026-10-16 (Figma 1674:4695): a text's colour, scale, rotation, blur, blend, opacity and
// grayscale, drawn the same way in the editor and the player.
describe('a text layer\'s look', () => {
  const nodeFor = (item, editable = false) => {
    const el = host()
    const layer = new TextOverlayLayer(el, editable ? { editable: true } : {})
    layer.setTexts([{ id: 'a', text: 'Batavia', x: 10, y: 10, ...item }])
    return el.querySelector('[data-text-id="a"]')
  }

  it('is white, upright and plain when nothing is set', () => {
    const node = nodeFor({})
    expect(node.style.color).toBe('rgb(248, 250, 252)')
    expect(node.style.transform).toBe('')
    expect(node.style.filter).toBe('')
    expect(node.style.opacity).toBe('')
  })

  it('draws colour with its strength, scale, rotation, blur, blend, opacity and grayscale', () => {
    const node = nodeFor({ color: '#ffaa00', colorOpacity: 0.5, scale: 2, rotation: 15, blur: 1.5, blend: 'multiply', opacity: 0.6, grayscale: true })
    expect(node.style.color).toBe('rgba(255, 170, 0, 0.5)')
    expect(node.style.transform).toBe('rotate(15deg) scale(2)')
    expect(node.style.filter).toBe('blur(1.5px) grayscale(1)')
    expect(node.style.mixBlendMode).toBe('multiply')
    expect(node.style.opacity).toBe('0.6')
  })

  it('keeps the soft shadow by default, and draws an outline or nothing when asked', () => {
    expect(nodeFor({}).style.textShadow).toContain('12px')
    expect(nodeFor({ effect: 'none' }).style.textShadow).toBe('none')
    const outlined = nodeFor({ effect: 'outline', effectColor: '#3b2412' }).style.textShadow
    expect(outlined).toContain('#3b2412')
    expect(outlined).not.toContain('12px')
    expect(nodeFor({ effect: 'outline', effectWidth: 0.12 }).style.textShadow).toContain('0.12em')
    expect(nodeFor({ effect: 'glow', effectColor: '#fdf6e3' }).style.textShadow).toContain('0 0 0.18em')
  })

  it('draws the comic lettering in Comic Relief', () => {
    expect(nodeFor({ font: 'comic' }).style.fontFamily).toContain('Comic Relief')
  })

  it('thickens the ComicAmerica stroke with the edge thickness', () => {
    expect(nodeFor({ font: 'comic-america', effect: 'outline', effectWidth: 0.1 }).style.getPropertyValue('--lp-ca-outline-w')).toBe('0.18em')
  })

  // Bart 2026-11-22: "color doesn't work anymore". ComicAmerica letters are a gradient clipped to the
  // text, so `color` never reached them.
  it('colours ComicAmerica letters through the fill, and inks the outline', () => {
    const node = nodeFor({ font: 'comic-america', color: '#fcd34d', effect: 'outline', effectColor: '#1c1917' })
    expect(node.style.getPropertyValue('--lp-ca-fill')).toBe('rgba(252,211,77,1)')
    expect(node.style.getPropertyValue('--lp-ca-shade')).toMatch(/^rgba\(/)
    expect(node.style.getPropertyValue('--lp-ca-ink')).toBe('#1c1917')
    expect(node.style.textShadow).toBe('none')
  })

  it('leaves ComicAmerica white on black when nothing is set', () => {
    const node = nodeFor({ font: 'comic-america' })
    expect(node.style.getPropertyValue('--lp-ca-fill')).toBe('')
    expect(node.style.getPropertyValue('--lp-ca-ink')).toBe('')
  })

  it('a preset patch with nulls clears what the old look set', () => {
    const el = host()
    const layer = new TextOverlayLayer(el)
    layer.setTexts([{ id: 'a', text: 'Batavia', x: 10, y: 10, font: 'comic-america', color: '#fcd34d', effect: 'outline', effectColor: '#000000' }])
    layer.patch('a', { font: 'history', color: '#2b1d14', effect: 'none', effectColor: null, colorOpacity: null })
    const node = el.querySelector('[data-text-id="a"]')
    expect(node.style.getPropertyValue('--lp-ca-fill')).toBe('')
    expect(node.style.textShadow).toBe('none')
    expect(node.style.color).toBe('rgb(43, 29, 20)')
  })

  it('the Format panel\'s live preview repaints it', () => {
    const el = host()
    const layer = new TextOverlayLayer(el)
    layer.setTexts([{ id: 'a', text: 'Batavia', x: 10, y: 10 }])
    layer.patch('a', { rotation: -30 })
    expect(el.querySelector('[data-text-id="a"]').style.transform).toBe('rotate(-30deg)')
  })
})

describe('TextOverlayLayer lock (the layer menu)', () => {
  it('a lock is saved with the texts, an unlock takes the flag away', () => {
    const onChange = vi.fn()
    const layer = new TextOverlayLayer(host(), { editable: true, onChange })
    layer.setTexts([{ id: 'a', text: 'Rome', x: 10, y: 10 }])
    layer.setLocked('a', true)
    expect(layer.isLocked('a')).toBe(true)
    expect(onChange.mock.calls.at(-1)[0][0].locked).toBe(1)
    layer.setLocked('a', false)
    expect(onChange.mock.calls.at(-1)[0][0]).not.toHaveProperty('locked')
    layer.setLocked('a', false)   // no change, no save
    expect(onChange).toHaveBeenCalledTimes(2)
  })

  it('a press on a locked box does not select it', () => {
    const el = host()
    document.body.appendChild(el)
    document.elementFromPoint = () => null
    const layer = new TextOverlayLayer(el, { editable: true })
    layer.setTexts([{ id: 'a', text: 'Rome', x: 10, y: 10, locked: 1 }])
    el.querySelector('[data-text-id="a"]').dispatchEvent(new Event('pointerdown', { bubbles: true }))
    expect(layer._selectedId).toBeNull()
    el.remove()
  })
})

describe('TextOverlayLayer lock: overlapping locked boxes', () => {
  it('a press on two locked boxes on top of each other goes on to what is under both, once', () => {
    const el = host()
    document.body.appendChild(el)
    const layer = new TextOverlayLayer(el, { editable: true })
    layer.setTexts([{ id: 'a', text: 'A', x: 10, y: 10, locked: 1 }, { id: 'b', text: 'B', x: 10, y: 10, locked: 1 }])
    const [a, b] = ['a', 'b'].map((id) => el.querySelector(`[data-text-id="${id}"]`))
    const floor = document.createElement('div')
    const reached = vi.fn()
    floor.addEventListener('pointerdown', reached)
    // what is under the point: the first box that still takes presses, else the floor
    document.elementFromPoint = () => [b, a].find((n) => n.style.pointerEvents !== 'none') ?? floor
    b.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    expect(reached).toHaveBeenCalledTimes(1)
    expect(layer._selectedId).toBeNull()
    el.remove()
  })
})

describe('text sized to the canvas, never past its bottom', () => {
  it('sizes text as a percentage of the canvas width, not the window', () => {
    expect(sizeCss({ size: 'sm' })).toBe('1.4cqw')
    expect(sizeCss({ size: 'md' })).toBe('2.2cqw')
    expect(sizeCss({ size: 'xl' })).toBe('4.6cqw')
    expect(sizeCss({ size: 'nonsense' })).toBe('2.2cqw')
    expect(sizeCss({ size: 'md' }, 0.5)).toBe('1.1cqw')
  })

  it('makes its host the size container those percentages refer to', () => {
    const el = host()
    new TextOverlayLayer(el)
    expect(el.style.containerType).toBe('size')
  })

  it('shrinks a box whose text would run past the canvas bottom, and stops at 40%', () => {
    const el = host()
    // A 1000x562 canvas.
    el.getBoundingClientRect = () => ({ top: 0, bottom: 562, height: 562, left: 0, right: 1000, width: 1000 })
    const layer = new TextOverlayLayer(el)
    const sizes = []
    // The box is 900px tall at full size and shrinks with its font.
    const realCreate = document.createElement.bind(document)
    const spy = vi.spyOn(document, 'createElement').mockImplementation((tag) => {
      const node = realCreate(tag)
      if (tag === 'div') {
        node.getBoundingClientRect = () => {
          const pct = parseFloat(node.style.fontSize) || 2.2
          if (node.dataset.textId) sizes.push(pct)
          return { top: 100, bottom: 100 + 800 * (pct / 2.2), height: 800 * (pct / 2.2) }
        }
      }
      return node
    })
    layer.setTexts([{ id: 'a', text: 'A long paragraph', x: 5, y: 15, size: 'md' }])
    spy.mockRestore()

    const node = el.querySelector('[data-text-id="a"]')
    const final = parseFloat(node.style.fontSize)
    expect(final).toBeLessThan(2.2)
    // 100 + 800 * f <= 562 - 11.24  ->  f <= ~0.56
    expect(100 + 800 * (final / 2.2)).toBeLessThanOrEqual(562 - 562 * 0.02)

    // A box that can never fit stops at 40% of its size instead of vanishing.
    el.getBoundingClientRect = () => ({ top: 0, bottom: 60, height: 60, left: 0, right: 1000, width: 1000 })
    layer._fitToStage(node, layer._texts[0])
    expect(parseFloat(node.style.fontSize)).toBeCloseTo(2.2 * 0.4, 3)
  })

  it('leaves text that fits at its full size', () => {
    const el = host()
    el.getBoundingClientRect = () => ({ top: 0, bottom: 562, height: 562, left: 0, right: 1000, width: 1000 })
    const layer = new TextOverlayLayer(el)
    layer.setTexts([{ id: 'a', text: 'Rome', x: 5, y: 5, size: 'lg' }])
    expect(el.querySelector('[data-text-id="a"]').style.fontSize).toBe('3.2cqw')
  })
})
