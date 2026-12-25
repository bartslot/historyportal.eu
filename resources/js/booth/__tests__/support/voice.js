/**
 * A voice that is only loudness: noise where a word is said, the hiss of a room where it is not.
 * Enough for everything the booth does with sound, which is finding pauses and cutting in them.
 */
import { seeded } from './reader.js'

/**
 * @param {Array<{t0: number, t1: number}>} spoken  from read()
 * @param {number} duration  seconds
 * @returns {Int16Array} 16-bit mono
 */
export function voice (spoken, duration, { sampleRate = 16000, room = 0.002, level = 0.2, random = seeded(3) } = {}) {
  const samples = new Int16Array(Math.round(duration * sampleRate))
  const edge = Math.round(0.012 * sampleRate)
  for (let i = 0; i < samples.length; i++) samples[i] = Math.round((random() * 2 - 1) * room * 32767)
  for (const { t0, t1 } of spoken) {
    const from = Math.round(t0 * sampleRate)
    const to = Math.min(samples.length, Math.round(t1 * sampleRate))
    for (let i = from; i < to; i++) {
      const shape = Math.min(1, (i - from) / edge, (to - 1 - i) / edge)
      samples[i] += Math.round((random() * 2 - 1) * level * shape * 32767)
    }
  }
  return samples
}

/** The spoken words that lie wholly between two times, and those a cut would go through. */
export function wordsBetween (spoken, from, to) {
  const inside = spoken.filter(w => w.t0 >= from - 0.002 && w.t1 <= to + 0.002)
  const cutThrough = spoken.filter(w => (w.t0 < from - 0.002 && w.t1 > from + 0.002) || (w.t0 < to - 0.002 && w.t1 > to + 0.002))
  return { inside, cutThrough }
}
