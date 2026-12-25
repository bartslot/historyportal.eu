import { describe, it, expect } from 'vitest'
import { envelope, findPauses, quietest } from '../pauses.js'
import { voice } from './support/voice.js'

const RATE = 16000
const words = (...spans) => spans.map(([t0, t1]) => ({ t0, t1 }))

describe('loudness per frame', () => {
  it('reads the room and the voice in dB', () => {
    const env = envelope(voice(words([1, 2]), 3, { sampleRate: RATE }), RATE)
    expect(env).toHaveLength(300)
    expect(env[50]).toBeLessThan(-50)    // the room
    expect(env[150]).toBeGreaterThan(-25) // the voice
  })

  it('takes floats as well as 16-bit samples', () => {
    const floats = new Float32Array(1600).fill(0.5)
    expect(envelope(floats, RATE)[0]).toBeCloseTo(-6.02, 1)
    expect(envelope(new Int16Array(1600).fill(16384), RATE)[0]).toBeCloseTo(-6.02, 1)
  })
})

describe('where the voice stops', () => {
  it('finds the pause between two phrases, and the quiet at both ends', () => {
    const { pauses } = findPauses(envelope(voice(words([1, 2], [2.6, 3.4]), 4.5, { sampleRate: RATE }), RATE))
    expect(pauses).toHaveLength(3)
    expect(pauses[0]).toMatchObject({ edge: 'start' })
    expect(pauses[0].end).toBeCloseTo(1, 1)
    expect(pauses[1].start).toBeCloseTo(2, 1)
    expect(pauses[1].end).toBeCloseTo(2.6, 1)
    expect(pauses[2]).toMatchObject({ edge: 'end' })
    expect(pauses[2].start).toBeCloseTo(3.4, 1)
  })

  it('does not take the gap between two words for a pause', () => {
    const { pauses } = findPauses(envelope(voice(words([1, 1.4], [1.5, 2]), 3, { sampleRate: RATE }), RATE))
    expect(pauses.map(p => p.edge)).toEqual(['start', 'end'])
  })

  it('does not take a click in a pause for a voice', () => {
    const { pauses } = findPauses(envelope(voice(words([1, 2], [2.5, 2.53], [3, 4]), 5, { sampleRate: RATE }), RATE))
    expect(pauses).toHaveLength(3)
    expect(pauses[1].start).toBeCloseTo(2, 1)
    expect(pauses[1].end).toBeCloseTo(3, 1)
  })

  it('still finds the pauses in a noisy room', () => {
    const { pauses, roomDb, voiceDb } = findPauses(envelope(voice(words([1, 2], [2.6, 3.4]), 4.5, { sampleRate: RATE, room: 0.02 }), RATE))
    expect(voiceDb - roomDb).toBeLessThan(25)
    expect(pauses).toHaveLength(3)
  })

  it('calls a recording with no voice in it one long pause', () => {
    const { pauses } = findPauses(envelope(voice([], 2, { sampleRate: RATE }), RATE))
    expect(pauses).toEqual([{ start: 0, end: 2, edge: 'both' }])
  })

  it('uses the room the booth measured, when it did', () => {
    // A reader who never pauses: the quiet tenth of the recording is still voice.
    const samples = voice(words([0, 4]), 4, { sampleRate: RATE })
    expect(findPauses(envelope(samples, RATE), { roomDb: -54 }).pauses).toEqual([])
  })

  it('has nothing to say about nothing', () => {
    expect(findPauses(new Float32Array(0))).toMatchObject({ pauses: [], duration: 0 })
  })
})

describe('where to cut when there is no pause', () => {
  it('finds the quietest moment in a stretch', () => {
    const env = envelope(voice(words([0, 1], [1.08, 2]), 2, { sampleRate: RATE }), RATE)
    expect(quietest(env, 0.5, 1.5)).toBeGreaterThan(1)
    expect(quietest(env, 0.5, 1.5)).toBeLessThan(1.08)
  })
})
