import { describe, it, expect } from 'vitest'
import { PACE, createPace, paceMark, paceVerdict } from '../pace.js'

/** A reader going at `wordsPerSecond` from second `from`, each word reported as it ends. */
const reading = (pace, wordsPerSecond, from, seconds, start = 0) => {
  let position = start
  for (let n = 1; n / wordsPerSecond <= seconds + 1e-9; n++) pace.at(from + n / wordsPerSecond, ++position)
  return position
}

describe('how fast the reader goes', () => {
  it('has no figure until it has heard a few seconds of reading', () => {
    const pace = createPace()
    pace.at(0, 0)
    pace.at(1, 3)
    expect(pace.wordsPerMinute(1)).toBe(null)
    reading(pace, 2.6, 1, 2, 3)
    expect(pace.wordsPerMinute(3)).toBe(null)       // a burst of words in three seconds says nothing yet
    reading(pace, 2.6, 3, 2, 8)
    expect(pace.wordsPerMinute(5)).not.toBe(null)
  })

  it('reads the narrator at the narrator\'s pace', () => {
    const pace = createPace()
    pace.at(0, 0)
    reading(pace, 2.6, 0, 10)
    expect(pace.wordsPerMinute(10)).toBeGreaterThan(150)
    expect(pace.wordsPerMinute(10)).toBeLessThan(162)
  })

  it('does not count a stop as slow reading', () => {
    const pace = createPace()
    pace.at(0, 0)
    const position = reading(pace, 2.6, 0, 4)
    reading(pace, 2.6, 9, 4, position)   // five seconds of silence in between
    expect(pace.wordsPerMinute(13)).toBeGreaterThan(125)
  })

  it('looks at the last seconds only', () => {
    const pace = createPace()
    pace.at(0, 0)
    const position = reading(pace, 1.5, 0, 20)
    reading(pace, 3.2, 20, 10, position)
    expect(pace.wordsPerMinute(30)).toBeGreaterThan(180)
  })

  it('does not count a restart as reading backwards', () => {
    const pace = createPace()
    pace.at(0, 0)
    reading(pace, 2.6, 0, 5)
    pace.at(5.5, 2)                      // back to the start of the sentence
    reading(pace, 2.6, 5.5, 4, 2)
    expect(pace.wordsPerMinute(9.5)).toBeGreaterThan(140)
    expect(pace.wordsPerMinute(9.5)).toBeLessThan(170)
  })

  it('takes whole sentences when reading by key', () => {
    const pace = createPace()
    pace.span(5, 12, 4)
    pace.span(9, 10, 3.5)
    expect(pace.wordsPerMinute(9)).toBe(Math.round(22 / 7.5 * 60))
  })

  it('forgets everything on reset', () => {
    const pace = createPace()
    pace.span(5, 12, 4)
    pace.reset()
    expect(pace.wordsPerMinute(5)).toBe(null)
  })
})

describe('what the figure means', () => {
  it('is slow, on pace or fast against the target', () => {
    expect(paceVerdict(null)).toBe(null)
    expect(paceVerdict(PACE.target)).toBe(0)
    expect(paceVerdict(120)).toBe(-1)
    expect(paceVerdict(190)).toBe(1)
  })

  it('sits in the middle of the gauge when on target', () => {
    expect(paceMark(PACE.target)).toBeCloseTo(0.5)
    expect(paceMark(40)).toBe(0)
    expect(paceMark(400)).toBe(1)
    expect(paceMark(null)).toBe(0.5)
  })
})
