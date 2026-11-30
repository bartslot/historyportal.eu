// @vitest-environment jsdom
import { describe, it, expect, vi, beforeAll } from 'vitest'

beforeAll(() => {
  // jsdom has no media playback or blob URLs.
  window.HTMLMediaElement.prototype.play = vi.fn(() => Promise.resolve())
  window.HTMLMediaElement.prototype.pause = vi.fn()
  window.HTMLMediaElement.prototype.load = vi.fn()
  URL.createObjectURL ??= () => 'blob:silence'
})

const load = () => import('../unlocked-audio.js')

describe('narration elements Safari lets play (unlocked-audio)', () => {
  it('plays every pooled element inside the click, which is what Safari unlocks', async () => {
    const { unlockAudio, _poolSize } = await load()
    const play = window.HTMLMediaElement.prototype.play
    play.mockClear()
    unlockAudio()
    expect(_poolSize()).toBe(6)
    expect(play).toHaveBeenCalledTimes(6)
  })

  it('lends an unlocked element with the track, and takes it back on release', async () => {
    const { leaseAudio, releaseAudio, _poolSize } = await load()
    const before = _poolSize()
    const a = leaseAudio('https://example.test/scene1.m4a')
    expect(a.src).toBe('https://example.test/scene1.m4a')
    expect(_poolSize()).toBe(before - 1)
    releaseAudio(a)
    expect(_poolSize()).toBe(before)
    expect(a.hasAttribute('src')).toBe(false)
  })

  it('never lets one scene\'s listeners fire for the next scene on the same element', async () => {
    const { leaseAudio, releaseAudio } = await load()
    const first = leaseAudio('https://example.test/scene1.m4a')
    const stale = vi.fn()
    first.addEventListener('ended', stale)
    first.addEventListener('timeupdate', stale, { once: true })
    releaseAudio(first)

    const second = leaseAudio('https://example.test/scene2.m4a')
    expect(second).toBe(first)   // the same unlocked element, reused
    const fresh = vi.fn()
    second.addEventListener('ended', fresh)
    second.dispatchEvent(new Event('ended'))
    second.dispatchEvent(new Event('timeupdate'))
    expect(stale).not.toHaveBeenCalled()
    expect(fresh).toHaveBeenCalledTimes(1)
    releaseAudio(second)
  })

  it('a second release in a row puts the element in the pool only once', async () => {
    const { leaseAudio, releaseAudio, _poolSize } = await load()
    const before = _poolSize()
    const a = leaseAudio('https://example.test/one.m4a')
    releaseAudio(a)
    releaseAudio(a)
    expect(_poolSize()).toBe(before)
  })

  it('falls back to a plain Audio when the pool is empty, as the player did before', async () => {
    const { leaseAudio, releaseAudio, _poolSize } = await load()
    const lent = Array.from({ length: _poolSize() }, () => leaseAudio('https://example.test/x.m4a'))
    const extra = leaseAudio('https://example.test/y.m4a')
    expect(lent).not.toContain(extra)
    expect(extra.src).toBe('https://example.test/y.m4a')
    releaseAudio(extra)
    lent.forEach(releaseAudio)
    expect(_poolSize()).toBe(6)
  })

  it('tells an autoplay refusal apart from a missing file', async () => {
    const { isAutoplayBlock } = await load()
    expect(isAutoplayBlock(new DOMException('x', 'NotAllowedError'))).toBe(true)
    expect(isAutoplayBlock(new DOMException('x', 'NotSupportedError'))).toBe(false)
  })
})
