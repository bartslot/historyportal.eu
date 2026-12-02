import { describe, it, expect, vi, beforeEach } from 'vitest'
import { DIE_SIDES, plainRoll, throwVectors, mountDice } from '../dice-roll.js'

// The deck's Dice button (Bart, 2026-12-02): one d6 thrown over the stage. The 3D world is faked here;
// the real one (dice-world.js) needs WebGL and is checked in the browser.

/** A world whose throws resolve when the test says so. */
function fakeWorld () {
  const throws = []
  const world = {
    throwOne: vi.fn(() => new Promise((resolve, reject) => throws.push({ resolve, reject }))),
    clear: vi.fn(), start: vi.fn(), stop: vi.fn(), resize: vi.fn(), dispose: vi.fn(),
  }
  return { world, throws, loadWorld: vi.fn(async () => ({ createDiceWorld: async () => world })) }
}

const flush = () => new Promise(r => setTimeout(r, 0))

describe('plainRoll', () => {
  it('gives every number from 1 to 6 and nothing else', () => {
    expect(plainRoll(() => 0)).toBe(1)
    expect(plainRoll(() => 0.9999)).toBe(DIE_SIDES)
  })
})

describe('throwVectors', () => {
  it('starts inside the fence and flies toward the middle', () => {
    for (const r of [0, 0.3, 0.7, 0.9999]) {
      const v = throwVectors(12, 7, () => r)
      // The fence stands 2 in from the edge and the die is 1.4 across: its centre starts at least 0.7 inside.
      expect(Math.abs(v.position[0])).toBeLessThanOrEqual(12 - 2 - 0.7)
      expect(Math.abs(v.position[2])).toBeLessThanOrEqual(7 - 2 - 0.7)
      expect(Math.sign(v.linear[0])).toBe(-Math.sign(v.position[0]))
    }
  })
})

describe('mountDice', () => {
  let host
  beforeEach(() => { host = document.createElement('div') })

  it('without a tumble gives the number in the middle and never loads the 3D world', async () => {
    const { loadWorld } = fakeWorld()
    const dice = mountDice(host, { loadWorld, tumble: false, random: () => 0.5 })

    expect(await dice.roll()).toEqual({ value: 4, x: 0.5, y: 0.5 })
    expect(loadWorld).not.toHaveBeenCalled()
  })

  it('a second throw while the first still flies: the first gives nothing, the second its number', async () => {
    const { world, throws, loadWorld } = fakeWorld()
    const dice = mountDice(host, { loadWorld, tumble: true })

    const first = dice.roll()
    await flush()
    const second = dice.roll()
    await flush()
    throws[0].reject(new Error('The roll was removed before it finished'))
    throws[1].resolve({ value: 6, x: 0.3, y: 0.6 })

    expect(await first).toBeNull()
    expect(await second).toEqual({ value: 6, x: 0.3, y: 0.6 })
    expect(world.throwOne).toHaveBeenCalledTimes(2)
    expect(host.querySelector('[data-dice-canvas]').style.display).toBe('block')
  })

  it('when the 3D world will not load it still gives a number, and stops trying 3D', async () => {
    const loadWorld = vi.fn(async () => { throw new Error('no WebGL') })
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const dice = mountDice(host, { loadWorld, tumble: true, random: () => 0 })

    expect(await dice.roll()).toEqual({ value: 1, x: 0.5, y: 0.5 })
    expect(await dice.roll()).toEqual({ value: 1, x: 0.5, y: 0.5 })
    expect(loadWorld).toHaveBeenCalledTimes(1)
    expect(host.querySelector('[data-dice-canvas]').style.display).toBe('none')
    warn.mockRestore()
  })

  it('clear hides the die and the throw in flight gives nothing', async () => {
    const { world, throws, loadWorld } = fakeWorld()
    const dice = mountDice(host, { loadWorld, tumble: true })

    const flying = dice.roll()
    await flush()
    dice.clear()
    throws[0].resolve({ value: 2, x: 0.5, y: 0.5 })

    expect(await flying).toBeNull()
    await flush()
    expect(world.clear).toHaveBeenCalled()
    expect(world.stop).toHaveBeenCalled()
    expect(host.querySelector('[data-dice-canvas]').style.display).toBe('none')
  })
})
