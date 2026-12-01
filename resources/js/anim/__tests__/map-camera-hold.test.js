import { describe, it, expect, vi, afterEach } from 'vitest'
import { animationTimeline } from '../timeline-panel.js'

/**
 * The map camera changes and animates only while its timeline row is selected (Bart 2026-12-01: "changing and animating
 * the camera is only possible when in the timeline the camera layer is selected. now it interferes too much"). Any
 * other selection holds the map still (lesson-map's __holdCamera), so a pan never moves or keys the camera.
 */
const panel = (targets = ['camera']) => {
  const p = animationTimeline({ sceneId: 'scene-1', sceneKind: 'map', tracks: [], targets, duration: 8 })
  p.$wire = { setTimeline: vi.fn() }
  p.$nextTick = () => {}
  p.$el = { querySelectorAll: () => [] }
  return p
}

afterEach(() => { delete window.__lessonMap })

describe('the map camera is held unless its row is selected', () => {
  it('holds it for another layer and frees it for the camera row', () => {
    const hold = vi.fn()
    window.__lessonMap = { __holdCamera: hold }
    const p = panel()
    p.objects = [{ target: 'camera', kind: 'camera' }]

    p.onObjectSelected('art_7')
    expect(hold).toHaveBeenLastCalledWith(true)

    p.selectObject('camera')
    expect(p.cameraSelected).toBe(true)
    expect(hold).toHaveBeenLastCalledWith(false)

    p.onObjectSelected(null)
    expect(hold).toHaveBeenLastCalledWith(true)
  })

  it('leaves a scene with no camera free to move, and holds nothing on a scene that cannot have one', () => {
    const hold = vi.fn()
    window.__lessonMap = { __holdCamera: hold }
    panel([]).onObjectSelected('art_7')
    expect(hold).toHaveBeenLastCalledWith(false)
  })

  it('a camera just added is selected, so it can be framed at once', () => {
    const hold = vi.fn()
    window.__lessonMap = { __holdCamera: hold }
    const p = panel([])
    p.addCamera()
    expect(p.activeTarget).toBe('camera')
    expect(hold).toHaveBeenLastCalledWith(false)
  })
})

describe('the camera stays selected while it is framed, and the hold follows the camera coming and going', () => {
  it('a press on the bare map (the editor\'s empty-stage selection) keeps the camera selected', () => {
    const hold = vi.fn()
    window.__lessonMap = { __holdCamera: hold }
    const p = panel()
    p.selectObject('camera')
    p.onObjectSelected('__bg__')
    expect(p.activeTarget).toBe('camera')
    expect(hold).toHaveBeenLastCalledWith(false)
  })

  it('an undo that brings a camera back holds it, one that takes it away frees the map', () => {
    const hold = vi.fn()
    window.__lessonMap = { __holdCamera: hold }
    const p = panel([])
    p.restore({ tracks: [], targets: ['camera'], duration: 8 })
    expect(hold).toHaveBeenLastCalledWith(true)
    p.restore({ tracks: [], targets: [], duration: 8 })
    expect(hold).toHaveBeenLastCalledWith(false)
  })
})
