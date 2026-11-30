import { describe, it, expect } from 'vitest'
import { normalizeCrop, cropFactors, sameCrop, boxToPicture, dragSide, centreShift, toScreen, fromScreen, applyCropToImg } from '../layer-crop.js'

describe('layer-crop', () => {
  it('clamps sides and drops an empty crop', () => {
    expect(normalizeCrop(null)).toBeNull()
    expect(normalizeCrop({ l: 0, t: 0, r: 0, b: 0 })).toBeNull()
    expect(normalizeCrop({ l: -1, t: 'x', r: 0.2, b: 2 })).toEqual({ l: 0, t: 0, r: 0.2, b: 0.9 })
    const c = normalizeCrop({ l: 0.8, r: 0.8 })
    expect(c.l + c.r).toBeCloseTo(0.9)
  })

  it('a dragged left side crops and moves the middle right by half', () => {
    const { crop, shift } = dragSide(null, 'l', 0.2, 0)
    expect(crop).toEqual({ l: 0.2, t: 0, r: 0, b: 0 })
    expect(shift.dx).toBeCloseTo(0.1)
    expect(cropFactors(crop)).toEqual({ fx: 0.8, fy: 1 })
  })

  it('a right side dragged left crops it, and never past the other side', () => {
    expect(dragSide({ l: 0.5 }, 'r', -0.9, 0).crop.r).toBeCloseTo(0.4)
    expect(dragSide(null, 'b', 0, -0.3).crop).toEqual({ l: 0, t: 0, r: 0, b: 0.3 })
  })

  it('resetting moves the middle back', () => {
    expect(centreShift({ l: 0.2 }, null).dx).toBeCloseTo(-0.1)
    expect(sameCrop(null, { l: 0 })).toBe(true)
  })

  it('maps a point of the box into the picture', () => {
    expect(boxToPicture({ l: 0.5 }, 0, 0.5)).toEqual({ fx: 0.5, fy: 0.5 })
  })

  it('screen and picture axes undo each other under rotation and mirroring', () => {
    const turn = { rotation: 30, flipX: true, flipY: false }
    const s = toScreen(10, 4, turn)
    const back = fromScreen(s.x, s.y, turn)
    expect(back.dx).toBeCloseTo(10)
    expect(back.dy).toBeCloseTo(4)
    expect(fromScreen(10, 0, { flipX: true }).dx).toBeCloseTo(-10)
  })

  it('draws the crop on the img and takes it off again', () => {
    const host = document.createElement('div')
    const img = document.createElement('img')
    host.appendChild(img)
    applyCropToImg(img, { l: 0.25, t: 0, r: 0.25, b: 0.5 })
    expect(img.style.position).toBe('absolute')
    expect(img.style.width).toBe('200%')
    expect(img.style.left).toBe('-50%')
    expect(img.style.height).toBe('200%')
    expect(img.style.clipPath).toContain('inset(')
    expect(img.style.getPropertyValue('mask-size')).toBe('50% 50%')
    expect(host.style.position).toBe('relative')
    applyCropToImg(img, null)
    expect(img.style.position).toBe('')
    expect(img.style.width).toBe('auto')
    expect(host.style.position).toBe('')
  })
})
