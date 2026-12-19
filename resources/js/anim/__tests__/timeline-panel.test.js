import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { animationTimeline, audioPeaks, peaksPath } from '../timeline-panel.js'
import { keyframeKinds, propertiesFor } from '../properties.js'

/**
 * Auto-keying: typing a number at the playhead records it.
 *
 * Bart: *"Timeline should register new keyframes upon value change. if the time has moved (not
 * same as previous keyframe)"*. Before this, changing a value only wrote to a keyframe that was
 * ALREADY under the playhead — so the common act, scrub forward and reposition, moved the layer
 * and recorded nothing. You had to remember the diamond, every time.
 *
 * The rule has one gate, and it is the one every keyframe editor uses: a property records only
 * once it is ANIMATED. Without that gate, nudging a title into place on an untouched scene starts
 * an animation nobody asked for, and there is no way left to simply position something.
 *
 * The component is a plain Alpine factory, so these drive the real object. `init()` is not called:
 * it wants $refs, a ResizeObserver and a live map, and none of that is what is under test here.
 */

const TEXT = 'text:1'

const panel = (tracks = []) => {
  const it = animationTimeline({ sceneId: 'scene-1', tracks, targets: [], duration: 8 })
  it.$wire = { setTimeline: vi.fn() }
  return it
}

const keys = (panel, target, property) => panel.keysOf(target, property)

beforeEach(() => {
  window.__lessonTextLayer = { _texts: [{ id: 1, kind: 'text', x: 12, y: 15 }], patch: vi.fn() }
})

afterEach(() => { delete window.__lessonTextLayer; delete window.__diorama })

describe('setValue records a keyframe at the playhead', () => {
  it('adds one when the property is animated and the playhead has moved off the last key', () => {
    const p = panel([{ target: TEXT, property: 'x', keyframes: [{ time: 1, value: 12 }] }])
    p.time = 3.601

    p.setValue(TEXT, 'x', 40)

    expect(keys(p, TEXT, 'x').map((k) => [k.time, k.value])).toEqual([[1, 12], [3.601, 40]])
  })

  it('updates the key under the playhead instead of adding a second one', () => {
    const p = panel([{ target: TEXT, property: 'x', keyframes: [{ time: 1, value: 12 }] }])
    p.time = 1

    p.setValue(TEXT, 'x', 40)

    expect(keys(p, TEXT, 'x')).toHaveLength(1)
    expect(keys(p, TEXT, 'x')[0].value).toBe(40)
  })

  /** A playhead dropped by clicking the lane is a float. 1.0000000001 is the same moment. */
  it('updates rather than stacking when the playhead is a float hair off the key', () => {
    const p = panel([{ target: TEXT, property: 'x', keyframes: [{ time: 1, value: 12 }] }])
    p.time = 1 + 1e-9

    p.setValue(TEXT, 'x', 40)

    expect(keys(p, TEXT, 'x')).toHaveLength(1)
    expect(keys(p, TEXT, 'x')[0].value).toBe(40)
  })

  it('leaves an un-animated property alone at the scene\'s start, so a layer can still just be positioned', () => {
    const p = panel()

    p.setValue(TEXT, 'x', 40)

    expect(keys(p, TEXT, 'x')).toEqual([])
    expect(window.__lessonTextLayer.patch).toHaveBeenCalledWith('1', { x: 40 })
  })

  it('records on the edited property only, not on its siblings', () => {
    const p = panel([
      { target: TEXT, property: 'x', keyframes: [{ time: 1, value: 12 }] },
      { target: TEXT, property: 'y', keyframes: [{ time: 1, value: 15 }] },
    ])
    p.time = 3.601

    p.setValue(TEXT, 'x', 40)

    expect(keys(p, TEXT, 'x')).toHaveLength(2)
    expect(keys(p, TEXT, 'y')).toHaveLength(1)
  })

  it('moves the layer whether or not it keys', () => {
    const p = panel([{ target: TEXT, property: 'x', keyframes: [{ time: 1, value: 12 }] }])
    p.time = 3.601

    p.setValue(TEXT, 'x', 40)

    expect(window.__lessonTextLayer.patch).toHaveBeenCalledWith('1', { x: 40 })
  })

  it('saves the new key through Livewire', () => {
    const p = panel([{ target: TEXT, property: 'x', keyframes: [{ time: 1, value: 12 }] }])
    p.time = 3.601

    p.setValue(TEXT, 'x', 40)

    expect(p.$wire.setTimeline).toHaveBeenCalledTimes(1)
    const saved = p.$wire.setTimeline.mock.calls[0][0]
    expect(saved.tracks[0].keyframes).toHaveLength(2)
  })

  it('does nothing at all with a value that is not a number', () => {
    const p = panel([{ target: TEXT, property: 'x', keyframes: [{ time: 1, value: 12 }] }])
    p.time = 3.601

    p.setValue(TEXT, 'x', Number.NaN)

    expect(keys(p, TEXT, 'x')).toHaveLength(1)
    expect(p.$wire.setTimeline).not.toHaveBeenCalled()
  })
})

describe('isAnimated', () => {
  it('is false for a property with no track and for one with an empty track', () => {
    expect(panel().isAnimated(TEXT, 'x')).toBe(false)
    expect(panel([{ target: TEXT, property: 'x', keyframes: [] }]).isAnimated(TEXT, 'x')).toBe(false)
  })

  it('is true from the first keyframe, which is what the diamond puts there', () => {
    expect(panel([{ target: TEXT, property: 'x', keyframes: [{ time: 0, value: 1 }] }])
      .isAnimated(TEXT, 'x')).toBe(true)
  })
})

describe('auto-key can be switched off', () => {
  it('records nothing while autoKey is off, but still moves the layer', () => {
    const p = panel([{ target: TEXT, property: 'x', keyframes: [{ time: 1, value: 12 }] }])
    p.autoKey = false
    p.time = 3.601

    p.setValue(TEXT, 'x', 40)

    expect(keys(p, TEXT, 'x')).toHaveLength(1)
    expect(window.__lessonTextLayer.patch).toHaveBeenCalledWith('1', { x: 40 })
  })
})

describe('spans — the bar a track draws', () => {
  const track = (kf) => ({ target: TEXT, property: 'x', keyframes: kf })

  it('runs from the first keyframe to the last', () => {
    const p = panel([track([{ time: 1, value: 0 }, { time: 2, value: 5 }, { time: 4.5, value: 9 }])])
    expect(p.spanOf(TEXT, 'x')).toEqual({ from: 1, to: 4.5 })
  })

  /** One key is a stored position, not a movement — the same rule applyFrame plays by. */
  it('is null under two keyframes, so a bar never claims a movement that will not happen', () => {
    expect(panel([track([{ time: 1, value: 0 }])]).spanOf(TEXT, 'x')).toBeNull()
    expect(panel().spanOf(TEXT, 'x')).toBeNull()
  })

  it('an object span covers every property it has', () => {
    const p = panel([
      { target: TEXT, property: 'x', keyframes: [{ time: 2, value: 0 }, { time: 3, value: 1 }] },
      { target: TEXT, property: 'y', keyframes: [{ time: 0.5, value: 0 }, { time: 6, value: 1 }] },
    ])
    expect(p.objectSpan(TEXT)).toEqual({ from: 0.5, to: 6 })
  })

  it('an object with nothing animated has no bar', () => {
    expect(panel([track([{ time: 1, value: 0 }])]).objectSpan(TEXT)).toBeNull()
  })

  // Absolute pixels, worked out by hand: zoom 100px/s, so 1s→100px plus the 10px lane pad that
  // keeps a key on 0 whole, and a 3.5s span is 350px wide.
  it('places the bar in pixels at the current zoom', () => {
    const p = panel()
    p.zoom = 100
    expect(p.barStyle({ from: 1, to: 4.5 })).toBe('left: 110px; width: 350px')
  })

  it('keeps a bar visible even when its span is far below a pixel', () => {
    const p = panel()
    p.zoom = 100
    expect(p.barStyle({ from: 1, to: 1.001 })).toBe('left: 110px; width: 2px')
  })

  it('hides the bar when there is no span at all', () => {
    expect(panel().barStyle(null)).toBe('display: none')
  })
})

describe('collapse all', () => {
  const twoObjects = (p) => {
    p.objects = [{ target: 'a' }, { target: 'b' }]
    p.openGroups = { a: true, b: true }
    return p
  }

  it('collapses every group when any is open', () => {
    const p = twoObjects(panel())
    p.toggleAllGroups()
    expect(p.openGroups).toEqual({ a: false, b: false })
  })

  it('opens every group when none is open', () => {
    const p = twoObjects(panel())
    p.openGroups = { a: false, b: false }
    p.toggleAllGroups()
    expect(p.openGroups).toEqual({ a: true, b: true })
  })

  it('one open group is enough to make the next press a collapse', () => {
    const p = twoObjects(panel())
    p.openGroups = { a: true, b: false }
    expect(p.anyGroupOpen).toBe(true)
    p.toggleAllGroups()
    expect(p.openGroups).toEqual({ a: false, b: false })
  })
})

describe('the eye', () => {
  it('hides EVERY node of the object, because a map scene draws each layer twice', () => {
    document.body.innerHTML = '<div data-text-id="1"></div><div data-text-id="1"></div>'
    const p = panel()

    p.toggleHidden(TEXT)

    const nodes = [...document.querySelectorAll('[data-text-id="1"]')]
    expect(p.isHidden(TEXT)).toBe(true)
    expect(nodes.map((n) => n.style.visibility)).toEqual(['hidden', 'hidden'])

    p.toggleHidden(TEXT)
    expect(p.isHidden(TEXT)).toBe(false)
    expect(nodes.map((n) => n.style.visibility)).toEqual(['', ''])
  })
})

describe('the diamond on a layer nobody has moved yet', () => {
  it('keys the value the row is showing rather than refusing in silence', () => {
    // x is absent, which is what a text layer positioned by the stylesheet actually stores.
    window.__lessonTextLayer = { _texts: [{ id: 1, kind: 'text', y: 15 }], patch: vi.fn() }
    const p = panel()
    p.time = 2

    p.toggleKey(TEXT, 'x')

    expect(keys(p, TEXT, 'x')).toEqual([{ time: 2, value: 0 }])
    expect(p.valueAt(TEXT, 'x'), 'and the field agrees with the keyframe').toBe(0)
  })

  it('still prefers the live value when there is one', () => {
    const p = panel()
    p.time = 2

    p.toggleKey(TEXT, 'x')

    expect(keys(p, TEXT, 'x')).toEqual([{ time: 2, value: 12 }])
  })
})

describe('canvas edits record keyframes, the way Figma auto-keyframe does', () => {
  const animated = () => panel([{ target: TEXT, property: 'x', keyframes: [{ time: 0, value: 12 }] }])

  it('keys an animated property moved on the canvas, at the playhead', () => {
    const p = animated()
    p.time = 2
    p.recordCanvasEdit(TEXT, { x: 50, y: 99 })
    expect(keys(p, TEXT, 'x').map((k) => [k.time, k.value])).toEqual([[0, 12], [2, 50]])
    expect(keys(p, TEXT, 'y')).toEqual([])   // y was never animated: a move is just a move
  })

  it('ignores the timeline writing its own sample back', () => {
    const p = animated()
    p.time = 2
    p.recordCanvasEdit(TEXT, { x: 12 })
    expect(keys(p, TEXT, 'x')).toHaveLength(1)
  })

  it('records nothing with auto-key off', () => {
    const p = animated()
    p.autoKey = false
    p.time = 2
    p.recordCanvasEdit(TEXT, { x: 50 })
    expect(keys(p, TEXT, 'x')).toHaveLength(1)
  })
})

describe('Delete removes the selected keys, and only when nobody is typing', () => {
  const withKeys = () => {
    const p = panel([{ target: TEXT, property: 'x', keyframes: [{ time: 0, value: 1 }, { time: 2, value: 2 }] }])
    p.$store = { view: { script: true, bottomTab: 'timeline' } }
    p.selected = ['text:1|x|2']
    return p
  }
  const key = (target, k = 'Delete') => ({ key: k, target, defaultPrevented: false })

  it('takes the key on the timeline and deletes the selection', () => {
    const p = withKeys()
    expect(p.isDeleteKey(key(document.body))).toBe(true)
    p.deleteSelected()
    expect(keys(p, TEXT, 'x').map((k) => k.time)).toEqual([0])
    expect(p.selected).toEqual([])
  })

  it('leaves Backspace alone in a field', () => {
    const p = withKeys()
    expect(p.isDeleteKey(key(document.createElement('input'), 'Backspace'))).toBe(false)
  })

  it('leaves it alone when the Timeline is not the tab on screen', () => {
    const p = withKeys()
    p.$store.view.bottomTab = 'script'
    expect(p.isDeleteKey(key(document.body))).toBe(false)
  })
})

describe('the canvas and the timeline agree on which layer is active', () => {
  it('maps a canvas selection id onto its timeline row', () => {
    const p = panel()
    p.objects = [{ target: 'art:231', kind: 'art' }, { target: 'text:txt_ab', kind: 'text' }, { target: 'rect:r1', kind: 'rect' }]
    expect(p.targetFromObjectId('art_231')).toBe('art:231')
    expect(p.targetFromObjectId('txt_ab')).toBe('text:txt_ab')
    expect(p.targetFromObjectId('r1')).toBe('rect:r1')
    expect(p.targetFromObjectId('')).toBeNull()        // background: nothing active
  })

  it('lights the 3D sky row and the background row they select (sweep 11-16)', () => {
    const p = panel()
    expect(p.targetFromObjectId('s25_sky')).toBe('s25sky:sky')
    expect(p.targetFromObjectId('s25_layer-2')).toBe('s25:layer-2')
    expect(p.targetFromObjectId('bg_1')).toBe('bg:1')
  })

  it('selects the sky on the 3D stage from its row', () => {
    const p = panel()
    const picked = []
    window.__stage25d = { select: (id) => picked.push(id) }
    p.selectObject('s25sky:sky')
    expect(picked).toEqual(['sky'])
    expect(p.activeTarget).toBe('s25sky:sky')
    delete window.__stage25d
  })

  it('a row name selects the layer on the canvas and NO keys, so Delete removes what the row names; a canvas click selects no keys', () => {
    const select = vi.fn()
    window.__lessonTextLayer.select = select
    const p = panel([{ target: TEXT, property: 'x', keyframes: [{ time: 0, value: 1 }, { time: 2, value: 3 }] }])
    p.objects = [{ target: TEXT, kind: 'text' }]
    p.$nextTick = () => {}
    p.$el = { querySelectorAll: () => [] }

    p.onObjectSelected('1')
    expect(p.activeTarget).toBe(TEXT)
    expect(p.selected).toEqual([])

    p.selectObject(TEXT)
    expect(select).toHaveBeenCalledWith('1')
    expect(p.selected).toEqual([])
  })
})

describe('diorama items have X and Z rows (their path in the diorama JSON)', () => {
  const DIO = 'dio:sailor_1'
  const stage = (keys) => {
    const calls = []
    const item = { id: 'sailor_1', cell: [0, 5], keys }
    window.__diorama = {
      items: () => [item],
      poseCell: () => [1.5, 6],
      placeCell: (id, cell) => calls.push(['place', id, cell]),
      keyHere: (id) => calls.push(['key', id]),
      removeKeys: (id, times) => calls.push(['remove', id, times]),
      update () {},
      select () {},
    }
    return calls
  }

  it('lists X and Z, with the path\'s keys as each row\'s keys', () => {
    stage([{ t: 0, cell: [0, 5] }, { t: 2, cell: [4, 7] }])
    const p = panel()
    expect(p.propertiesOf(DIO).map(r => r.key)).toEqual(['x', 'z'])
    expect(p.keysOf(DIO, 'x').map(k => [k.time, k.value])).toEqual([[0, 0], [2, 4]])
    expect(p.keysOf(DIO, 'z').map(k => [k.time, k.value])).toEqual([[0, 5], [2, 7]])
    p.time = 2
    expect(p.hasKeyHere(DIO, 'x')).toBe(true)
  })

  it('the field shows where it stands at the playhead; typing moves it through the stage', () => {
    const calls = stage([])
    const p = panel()
    expect(p.valueAt(DIO, 'x')).toBe(1.5)
    expect(p.valueAt(DIO, 'z')).toBe(6)
    p.setValue(DIO, 'z', 9)
    expect(calls).toEqual([['place', 'sailor_1', [1.5, 9]]])
    expect(p.$wire.setTimeline).not.toHaveBeenCalled()      // never a timeline track
  })

  it('the diamond keys it at the playhead through the stage', () => {
    const calls = stage([])
    panel().toggleKey(DIO, 'x')
    expect(calls).toEqual([['key', 'sailor_1']])
  })

  it('Delete removes its selected keys through the stage', () => {
    const calls = stage([{ t: 0, cell: [0, 5] }, { t: 2, cell: [4, 7] }])
    const p = panel()
    p.selected = [`${DIO}|x|2`]
    p.deleteSelected()
    expect(calls).toEqual([['remove', 'sailor_1', [2]]])
  })
})

/**
 * A timeline row's number field is a live view too: every keystroke and scrub step writes the
 * object at once, and the save waits for a pause; the value the teacher settles on saves now.
 *
 * Looped over every keyframeable property, so a property added to the registry is covered for free.
 * A diorama item is left out: its keys live in its own JSON, not in these tracks. So is the 3D camera: its keys are
 * the two ends of its move, framed on the canvas.
 */
describe('every keyframeable row saves live while it is typed or dragged', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  for (const kind of keyframeKinds().filter((k) => !['dio', 's25cam'].includes(k))) {
    for (const prop of propertiesFor(kind)) {
      it(`${kind}.${prop.key}: the pause saves a live edit, a settled value saves at once`, () => {
        const target = `${kind}:1`
        const p = panel([{ target, property: prop.key, keyframes: [{ time: 1, value: 0 }, { time: 3, value: 1 }] }])
        p.time = 2

        p.setValue(target, prop.key, 0.5, { flush: false })
        vi.advanceTimersByTime(300)
        expect(p.$wire.setTimeline).not.toHaveBeenCalled()

        vi.advanceTimersByTime(1000)
        expect(p.$wire.setTimeline).toHaveBeenCalledTimes(1)

        p.setValue(target, prop.key, 0.7)
        expect(p.$wire.setTimeline).toHaveBeenCalledTimes(2)
      })
    }
  }
})

/**
 * A live edit still waiting for its pause survives a reload: the draft is stashed on pagehide and
 * comes back, and saves, on the next init. Scene-scoped, so another scene never picks it up.
 */
describe('an unsent live edit survives a reload', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    sessionStorage.clear()
  })
  afterEach(() => {
    vi.useRealTimers()
    sessionStorage.clear()
  })

  it('stashes the pending draft, restores it on the next panel, and saves it', () => {
    const target = 'bal:1'
    const tracks = [{ target, property: 'tip_y', keyframes: [{ time: 1, value: 0 }, { time: 3, value: 1 }] }]
    const first = panel(tracks)
    first.time = 2
    first.setValue(target, 'tip_y', 0.5, { flush: false })
    first.stashDraft()

    const second = panel([])
    second.restoreDraft()
    expect(second.tracks).toEqual(first.tracks)

    vi.advanceTimersByTime(1000)
    expect(second.$wire.setTimeline).toHaveBeenCalledTimes(1)
    expect(sessionStorage.length).toBe(0)
  })

  it('stashes nothing when no live edit is waiting', () => {
    panel([]).stashDraft()
    expect(sessionStorage.length).toBe(0)
  })
})

describe('a stashed draft expires', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    sessionStorage.clear()
  })
  afterEach(() => {
    vi.useRealTimers()
    sessionStorage.clear()
  })

  it('ignores a draft written more than ten minutes ago', () => {
    const target = 'bal:1'
    const first = panel([{ target, property: 'tip_y', keyframes: [{ time: 1, value: 0 }, { time: 3, value: 1 }] }])
    first.time = 2
    first.setValue(target, 'tip_y', 0.5, { flush: false })
    first.stashDraft()

    vi.advanceTimersByTime(11 * 60 * 1000)
    const second = panel([])
    second.restoreDraft()
    expect(second.tracks).toEqual([])
    expect(second.$wire.setTimeline).not.toHaveBeenCalled()
  })
})

describe('the 3D camera row', () => {
  afterEach(() => { delete window.__stage25d })

  it('shows the camera\'s keys and its pose at the playhead, ends at the timeline\'s edge, and hands edits to the stage', () => {
    const pose = (z) => ({ x: 0, y: 1.6, z, fov: 50 })
    const stage = { cameraInfo: () => ({ keys: [{ t: 0, pose: pose(0) }, { t: 8.45, pose: pose(4) }], pose: pose(2) }), setCameraValue: vi.fn(), toggleCameraKey: vi.fn() }
    window.__stage25d = stage
    const p = panel([])
    expect(p.keysOf('s25cam', 'z')).toEqual([{ time: 0, value: 0 }, { time: 8, value: 4 }])
    expect(p.valueAt('s25cam', 'z')).toBe(2)
    p.setValue('s25cam', 'z', 3)
    expect(stage.setCameraValue).toHaveBeenCalledWith('z', 3)
    p.toggleKey('s25cam', 'z')
    expect(stage.toggleCameraKey).toHaveBeenCalled()
    expect(p.$wire.setTimeline).not.toHaveBeenCalled()
  })
})

describe('auto-key on a property with no keys yet', () => {
  it('past the start: keeps the old value at 0 and keys the new one at the playhead', () => {
    const p = panel([])
    p.time = 2
    p.setValue(TEXT, 'x', 40)
    expect(p.keysOf(TEXT, 'x')).toEqual([expect.objectContaining({ time: 0, value: 12 }), expect.objectContaining({ time: 2, value: 40 })])
  })

  it('at the start, or with auto-key off: only places the object', () => {
    const p = panel([])
    p.setValue(TEXT, 'x', 40)
    expect(p.keysOf(TEXT, 'x')).toEqual([])
    p.time = 2
    p.autoKey = false
    p.setValue(TEXT, 'x', 50)
    expect(p.keysOf(TEXT, 'x')).toEqual([])
  })

  it('a canvas drag keys only what it changed', () => {
    const p = panel([])
    p.time = 2
    p.canvasSeen[TEXT] = { x: 12, y: 15 }
    p.recordCanvasEdit(TEXT, { x: 30, y: 15 })
    expect(p.keysOf(TEXT, 'x').map((k) => [k.time, k.value])).toEqual([[0, 12], [2, 30]])
    expect(p.keysOf(TEXT, 'y')).toEqual([])
  })
})

describe('the rows on opening a scene', () => {
  afterEach(() => { delete window.__stage25d })

  it('are closed, with the ruler and the camera held at the top while the rest scroll', () => {
    window.__stage25d = { items: () => [{ id: 'layer-0', label: 'Sea' }, { id: 'camera', label: 'Camera', icon: 'camera' }] }
    const p = panel([])
    p.refreshObjects()
    expect(p.objects.map((o) => o.target)[0]).toBe('s25cam')
    expect(p.objects.every((o) => p.openGroups[o.target] === false)).toBe(true)
    p.tracksScrolled = 100
    expect(p.rulerPinStyle).toContain('translateY(100px)')
    expect(p.pinnedStyle(p.objects[0])).toContain('translateY(100px)')
    expect(p.pinnedStyle(p.objects[1])).toBe('')
  })
})

describe('the keyboard', () => {
  const press = (code, extra = {}) => ({ code, target: document.body, preventDefault: vi.fn(), ...extra })

  beforeEach(() => { vi.stubGlobal('requestAnimationFrame', () => 1); vi.stubGlobal('cancelAnimationFrame', () => {}) })
  afterEach(() => vi.unstubAllGlobals())

  it('Space plays a scene with no keyframes, whichever tab of the dock shows', () => {
    const p = panel([])
    p.$store = { view: { script: true, bottomTab: 'assets' } }
    const e = press('Space')
    p.onKeydown(e)
    expect(p.playing).toBe(true)
    expect(e.preventDefault).toHaveBeenCalled()
    p.onKeydown(press('Space'))
    expect(p.playing).toBe(false)
  })

  it('the arrows scrub and stop at both ends; Shift is a second; a field keeps its keys', () => {
    const p = panel([])
    p.seek = (t) => { p.time = t }
    p.revealPlayhead = () => {}
    p.onKeydown(press('ArrowRight'))
    expect(p.time).toBeCloseTo(0.1)
    p.onKeydown(press('ArrowRight', { shiftKey: true }))
    expect(p.time).toBeCloseTo(1.1)
    p.time = 0
    p.onKeydown(press('ArrowLeft'))
    expect(p.time).toBe(0)
    p.time = 7.95
    p.onKeydown(press('ArrowRight'))
    expect(p.time).toBe(8)
    const typing = press('ArrowLeft', { target: document.createElement('input') })
    p.onKeydown(typing)
    expect(p.time).toBe(8)
    expect(typing.preventDefault).not.toHaveBeenCalled()
  })

  it('follows the lesson\'s scene length only when still at the old one', () => {
    const p = panel([])
    p.fit = () => {}
    p.followSceneLength({ was: 8, seconds: 6 })
    expect(p.duration).toBe(6)
    p.followSceneLength({ was: 8, seconds: 5 })
    expect(p.duration).toBe(6)
  })
})

describe('pressing a word in the narration strip', () => {
  let frame = null
  beforeEach(() => {
    vi.stubGlobal('requestAnimationFrame', (fn) => { frame = fn; return 1 })
    vi.stubGlobal('cancelAnimationFrame', () => {})
  })
  afterEach(() => { vi.unstubAllGlobals(); frame = null })

  it('keeps playing from that word instead of jumping back on the next frame', () => {
    const p = panel([])
    p.seek = (t) => { p.time = t }
    p.revealPlayhead = () => {}
    const now = vi.spyOn(performance, 'now').mockReturnValue(1000)

    p.play()
    now.mockReturnValue(2000)        // one second in
    frame()
    expect(p.time).toBeCloseTo(1)

    p.seekToWord(5)
    now.mockReturnValue(2100)        // the next frame, 0.1 s later
    frame()
    expect(p.time).toBeCloseTo(5.1)
    expect(p.playing).toBe(true)
    now.mockRestore()
  })

  it('starts playback from that word while paused', () => {
    const p = panel([])
    p.seek = (t) => { p.time = t }
    p.revealPlayhead = () => {}
    p.seekToWord(3)
    expect(p.time).toBe(3)
    expect(p.playing).toBe(true)
    p.pause()
  })
})

/** A stand-in <audio>: jsdom has no media playback. */
class FakeAudio {
  static made = []
  constructor () { this.paused = true; this.ended = false; this.error = null; this.currentTime = 0; this.duration = NaN; this.readyState = 0; this.listeners = {}; FakeAudio.made.push(this) }
  play () { this.paused = false; return Promise.resolve() }
  pause () { this.paused = true }
  addEventListener (name, fn) { this.listeners[name] = fn }
  loaded (duration) { this.duration = duration; this.readyState = 1; this.listeners.loadedmetadata?.() }
}

describe('the narration plays with the timeline (Bart, 2026-11-23)', () => {
  let frame = null
  let scene = 100
  const voiced = (extra = {}) => {
    const p = animationTimeline({ sceneId: `voiced-${scene++}`, tracks: [], targets: [], duration: 6, audioUrl: '/storage/a.mp3', ...extra })
    p.$wire = { setTimeline: vi.fn() }
    p.seek = (t) => { p.time = t }
    p.revealPlayhead = () => {}
    return p
  }
  beforeEach(() => {
    FakeAudio.made = []
    vi.stubGlobal('Audio', FakeAudio)
    vi.stubGlobal('requestAnimationFrame', (fn) => { frame = fn; return 1 })
    vi.stubGlobal('cancelAnimationFrame', () => {})
  })
  afterEach(() => { vi.unstubAllGlobals(); frame = null })

  it('play starts the voice at the playhead, and pause stops it', () => {
    const p = voiced()
    p.time = 2
    p.play()
    const audio = FakeAudio.made[0]
    expect(audio.paused).toBe(false)
    expect(audio.currentTime).toBe(2)
    p.pause()
    expect(audio.paused).toBe(true)
  })

  it('the playhead follows the voice while it plays', () => {
    const p = voiced()
    p.play()
    FakeAudio.made[0].currentTime = 1.5
    frame()
    expect(p.time).toBeCloseTo(1.5, 1)
    p.pause()
  })

  it('pressing a word plays the voice from that word', () => {
    const p = voiced()
    p.seekToWord(4.2)
    expect(p.playing).toBe(true)
    expect(FakeAudio.made[0].currentTime).toBe(4.2)
    expect(FakeAudio.made[0].paused).toBe(false)
    p.pause()
  })

  it('the length follows the clip, but never cuts off a key', () => {
    const p = voiced()
    p.listenToNarration()
    FakeAudio.made[0].loaded(11.37)
    expect(p.duration).toBeCloseTo(11.37)

    const q = voiced({ tracks: [{ target: 'text:1', property: 'x', keyframes: [{ time: 0, value: 0 }, { time: 14, value: 9 }] }] })
    q.listenToNarration()
    FakeAudio.made[1].loaded(11.37)
    expect(q.duration).toBe(14)
  })

  it('never cuts a voyage crossing short', () => {
    const p = voiced({ sailLeg: { from: [0, 0], to: [1, 1] } })
    p.sailSpan = () => ({ start: 0, end: 20 })
    p.listenToNarration()
    FakeAudio.made[0].loaded(5)
    expect(p.duration).toBe(20)
  })

  it('a Length the teacher typed stays, until they hand it back', () => {
    const p = voiced({ durationSet: true })
    p.fit = () => {}
    p.listenToNarration()
    FakeAudio.made[0].loaded(11.37)
    expect(p.duration).toBe(6)
    p.matchNarration()
    expect(p.duration).toBeCloseTo(11.37)
    expect(p.$wire.setTimeline).toHaveBeenCalledWith(expect.objectContaining({ durationSet: false }))
  })

  it('a clip dragged later starts the voice when the playhead reaches it (Bart, 2026-11-24)', () => {
    const p = voiced({ narrationStart: 2 })
    p.listenToNarration()
    FakeAudio.made[0].loaded(5)
    expect(p.duration).toBe(7)                       // the Length runs to the clip's new end
    expect(p.narrationSpan).toEqual({ from: 2, to: 7 })
    p.time = 1
    p.play()
    const audio = FakeAudio.made[0]
    expect(audio.paused).toBe(true)                  // before the clip: quiet
    p._startedAt = performance.now() - 1200          // 1.2 s later the playhead is at 2.2
    frame()
    expect(audio.paused).toBe(false)
    expect(audio.currentTime).toBeCloseTo(0.2, 1)    // the clip's own time
    audio.currentTime = 1
    frame()
    expect(p.time).toBeCloseTo(3, 1)                 // and the playhead follows it, moved along
    p.pause()
  })

  it('a clip without word timings (Azure) still shows its words, spread over the clip (Bart, 2026-12-19)', () => {
    const p = voiced({ alignment: [], script: 'Marco left Venice. He reached Samarkand.', narrationStart: 1 })
    p.wordsOfClip()
    expect(p.spans).toEqual([])                      // no length yet, so nowhere to put them
    p.listenToNarration()
    FakeAudio.made[0].loaded(8)
    expect(p.wordsEstimated).toBe(true)
    expect(p.spans.map((w) => w.word)).toEqual(['Marco', 'left', 'Venice', 'He', 'reached', 'Samarkand'])
    expect(p.spans[0].start).toBe(1)                 // on the scene's clock, where the clip starts
    expect(p.spans.at(-1).end).toBeCloseTo(9, 6)
    p.time = 7
    expect(p.spokenSentence.words.map((w) => w.word)).toEqual(['He', 'reached', 'Samarkand'])
  })

  it('a clip with its own timings keeps them', () => {
    const alignment = Array.from('Hi there').map((character, i) => ({ character, start_time: 2 + i * 0.1, end_time: 2.1 + i * 0.1 }))
    const p = voiced({ alignment, script: 'Hi there' })
    p.wordsOfClip()
    p.listenToNarration()
    FakeAudio.made[0].loaded(8)
    expect(p.wordsEstimated).toBe(false)
    expect(p.spans[0]).toMatchObject({ word: 'Hi', start: 2 })
  })

  it('moving the clip moves its words and is saved with the timeline', () => {
    const p = voiced()
    p.audioSpans = [{ word: 'Hi', start: 0.5, end: 0.8 }]
    p.setNarrationStart(0)
    expect(p.spans[0].start).toBe(0.5)
    p.setNarrationStart(1.25)
    p.save()
    expect(p.spans[0].start).toBe(1.75)
    expect(p.$wire.setTimeline).toHaveBeenCalledWith(expect.objectContaining({ narrationStart: 1.25 }))
    p.setNarrationStart(-3)
    expect(p.narrationStart).toBe(0)                 // never before the scene starts
  })

  it('a new recording reaches the lane without rebuilding the panel (Bart, 2026-11-27)', () => {
    const p = voiced({ audioStale: true, alignment: [] })
    p.listenToNarration()
    FakeAudio.made[0].loaded(9)
    expect(p.narrationStale).toBe(true)
    // Saves re-fire scene:load with the recording being replaced: that changes nothing.
    p.followRecording({ audioUrl: '/storage/b.mp3', audioFresh: false })
    expect(FakeAudio.made).toHaveLength(1)
    p.followRecording({ audioUrl: '/storage/b.mp3', audioFresh: true, audioAlignment: [] })
    expect(FakeAudio.made[0].paused).toBe(true)        // the old voice stops
    expect(FakeAudio.made[1].src).toBe('/storage/b.mp3')
    expect(p.narrationStale).toBe(false)
    FakeAudio.made[1].loaded(4)
    expect(p.duration).toBeCloseTo(4)                  // and the Length follows the new clip
  })

  it('plays at full volume from the Script tab, at the lane level in the Timeline tab (Bart, 2026-11-27)', () => {
    const p = voiced()
    p.$store = { view: { bottomTab: 'timeline', script: true } }
    p.setNarrationVolume(0.3)
    expect(p.narration().volume).toBeCloseTo(0.3)
    p.$store.view.bottomTab = 'script'
    expect(p.narration().volume).toBe(1)
    p.toggleNarrationMute()
    expect(p.narration().volume).toBe(1)               // the lane's mute is the Timeline tab's, not the Script tab's
    p.$store.view.bottomTab = 'timeline'
    expect(p.narration().volume).toBe(0)
  })

  it('a scene without audio keeps its length and plays silently', () => {
    const p = voiced({ audioUrl: null })
    p.listenToNarration()
    p.play()
    expect(FakeAudio.made).toHaveLength(0)
    expect(p.duration).toBe(6)
    p.pause()
  })
})

describe('the narration lane (Bart, 2026-11-24)', () => {
  afterEach(() => { vi.unstubAllGlobals(); try { localStorage.clear() } catch {} })

  it('turns samples into peaks scaled to the loudest', () => {
    const peaks = audioPeaks(new Float32Array([0, 0.1, -0.5, 0.2, 0.25, -0.05]), 3)
    expect(peaks.map((x) => Math.round(x * 100) / 100)).toEqual([0.2, 1, 0.5])
    expect(peaksPath([1, 0])).toBe('M0.5 4.0v92.0M1.5 49.5v1.0')
  })

  it('the volume slider sets the voice and is remembered; the speaker mutes', () => {
    vi.stubGlobal('Audio', FakeAudio)
    FakeAudio.made = []
    const p = animationTimeline({ sceneId: 'vol-1', tracks: [], targets: [], duration: 6, audioUrl: '/a.mp3' })
    const audio = p.narration()
    p.setNarrationVolume(0.4)
    expect(audio.volume).toBe(0.4)
    expect(localStorage.getItem('timeline-narration-volume')).toBe('0.4')
    p.toggleNarrationMute()
    expect(audio.volume).toBe(0)
    p.toggleNarrationMute()
    expect(audio.volume).toBe(0.4)
  })

  it('Space lets go of a focused button, so its keyup does not press it again', () => {
    const p = animationTimeline({ sceneId: 'kb-1', tracks: [], targets: [], duration: 6 })
    p.play = vi.fn()
    const button = { tagName: 'BUTTON', blur: vi.fn(), closest: () => null }
    p.onKeydown({ code: 'Space', target: button, preventDefault: () => {} })
    expect(button.blur).toHaveBeenCalled()
    expect(p.play).toHaveBeenCalled()
  })
})

describe("a figure's layer bar has two ends (Bart, 2026-11-28)", () => {
  const withFigure = (until = null) => {
    const p = panel()
    p.$wire = { setTimeline: vi.fn(), setLayerAppearAt: vi.fn(), setLayerLeaveAt: vi.fn() }
    p.objects = [{ target: 'art:7', kind: 'art', entrance: { from: 2, to: 2.6 }, until }]
    return p
  }

  it('ends at the scene end until it is dragged in', () => {
    expect(withFigure().barOf('art:7')).toEqual({ from: 2, to: 8 })
    expect(withFigure(5).barOf('art:7')).toEqual({ from: 2, to: 5 })
  })

  it('saves an end dragged in as when the figure leaves, and only that', () => {
    const p = withFigure()
    p.commitBar('art:7', { target: 'art:7', from: 2, to: 6.04 })
    expect(p.$wire.setLayerLeaveAt).toHaveBeenCalledWith(7, 6)
    expect(p.$wire.setLayerAppearAt).not.toHaveBeenCalled()
    expect(p.barOf('art:7')).toEqual({ from: 2, to: 6 })
  })

  it('dragged back to the scene end, it stays to the end again', () => {
    const p = withFigure(5)
    p.commitBar('art:7', { target: 'art:7', from: 2, to: 8 })
    expect(p.$wire.setLayerLeaveAt).toHaveBeenCalledWith(7, null)
  })
})
