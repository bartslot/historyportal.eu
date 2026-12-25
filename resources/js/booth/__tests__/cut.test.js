import { describe, it, expect } from 'vitest'
import { buildScript } from '../script.js'
import { createMatcher } from '../matcher.js'
import { envelope, findPauses } from '../pauses.js'
import { CUT, fileName, pickTakes, planLine, renderLine } from '../cut.js'
import { listen, read, recognise, seeded } from './support/reader.js'
import { voice, wordsBetween } from './support/voice.js'

const RATE = 16000
const MARCO = `In 1271 Marco Polo left Venice with his father and his uncle. He was seventeen years old.
The journey to the court of Kublai Khan took more than three years. They crossed deserts, mountains and wide rivers.
At the palace the Great Khan welcomed the travellers. Marco learned the languages of the empire. He served the Khan for seventeen years.`
const script = buildScript(MARCO)

/**
 * One recording, start to finish: a reader says the script, a recogniser reports it, the matcher
 * follows, and the sound of it is a voice made of noise.
 */
function record (how = {}, hearing = {}, byKey = null) {
  const said = read(script, how)
  const matcher = createMatcher(script, { start: how.from ?? 0 })
  if (byKey) byKey(matcher, said)
  else listen(matcher, recognise(said.spoken, hearing))
  const samples = voice(said.spoken, said.duration, { sampleRate: RATE })
  const env = envelope(samples, RATE)
  const { pauses, duration } = findPauses(env)
  return { ...said, run: { visits: matcher.stop().visits, samples, sampleRate: RATE, env, pauses, duration } }
}

/** The words a line should hold: for each of its sentences, those of the last time it was read to the end. */
function expected (line, recordings) {
  const out = []
  for (let s = line.firstSentence; s < line.firstSentence + line.sentenceCount; s++) {
    for (let r = recordings.length - 1; r >= 0; r--) {
      const last = recordings[r].reads.filter(x => x.sentence === s && x.complete).pop()
      if (!last) continue
      out.push(...recordings[r].spoken.filter(w => w.t0 >= last.t0 - 1e-6 && w.t1 <= last.t1 + 1e-6).map(w => [r, w.word]))
      break
    }
  }
  return out
}

/** The words a plan really holds, and the cuts that would go through a word. */
function held (plan, recordings) {
  const words = []
  let cutThrough = 0
  for (const part of plan.parts) {
    const found = wordsBetween(recordings[part.run].spoken, part.from, part.to)
    words.push(...found.inside.map(w => [part.run, w.word]))
    cutThrough += found.cutThrough.length
  }
  return { words, cutThrough }
}

const plans = (recordings) => {
  const runs = recordings.map(r => r.run)
  const takes = pickTakes(runs, script)
  return script.lines.map(line => planLine(line, takes, runs))
}

/** Every line holds exactly its own words, in order, and no cut goes through a word. */
function expectClean (recordings) {
  const planned = plans(recordings)
  script.lines.forEach((line, n) => {
    const { words, cutThrough } = held(planned[n], recordings)
    expect(planned[n].missing, `line ${n + 1} missing`).toEqual([])
    expect(cutThrough, `line ${n + 1} cuts through a word`).toBe(0)
    expect(words, `line ${n + 1}`).toEqual(expected(line, recordings))
  })
  return planned
}

describe('one read, start to finish', () => {
  const recording = record()

  it('cuts every line out with exactly its own words', () => {
    const planned = expectClean([recording])
    expect(planned.map(p => p.parts.length)).toEqual([1, 1, 1])
    expect(planned.every(p => p.parts.every(part => !part.soft))).toBe(true)
  })

  it('keeps a little room before the first word and after the last', () => {
    const [first, second] = plans([recording])
    const opening = recording.spoken[0]
    expect(opening.t0 - first.parts[0].from).toBeGreaterThan(0.1)
    expect(opening.t0 - first.parts[0].from).toBeLessThan(0.2)
    const closing = recording.spoken.filter(w => script.words[w.word].line === 0).pop()
    expect(first.parts[0].to - closing.t1).toBeGreaterThan(0.2)
    expect(first.parts[0].to - closing.t1).toBeLessThan(0.35)
    // Two lines never share a moment of the recording.
    expect(second.parts[0].from).toBeGreaterThanOrEqual(first.parts[0].to)
  })

  it('never cuts between two sentences of a line read in one go', () => {
    const [first] = plans([recording])
    const said = recording.spoken.filter(w => script.words[w.word].line === 0)
    expect(first.seconds).toBeGreaterThan(said[said.length - 1].t1 - said[0].t0)
  })

  it.each([21, 22, 23, 24, 25, 26])('holds with a recogniser that is late by anything up to a second (seed %i)', (seed) => {
    const random = seeded(seed)
    expectClean([record({ random }, { lag: [0.1, 1.0], random })])
  })

  it.each([31, 32, 33])('holds with a reader who rushes from one sentence into the next (seed %i)', (seed) => {
    const random = seeded(seed)
    expectClean([record({ sentencePause: 0.3, linePause: 0.5, random }, { random })])
  })
})

describe('a sentence said again', () => {
  it('takes the second try and leaves out the first, and the "sorry" between them', () => {
    const recording = record({ stumbles: [{ sentence: 2, after: 5, pause: 0.8, aside: 'sorry' }] })
    const planned = expectClean([recording])
    expect(planned[1].parts).toHaveLength(1)
    const aside = recording.spoken.find(w => w.word === null)
    expect(planned.flatMap(p => p.parts).some(part => aside.t0 >= part.from && aside.t1 <= part.to)).toBe(false)
  })

  it('joins the pieces when only the second sentence of a line was said again', () => {
    const recording = record({ stumbles: [{ sentence: 5, after: 4, pause: 0.7 }] })
    const planned = expectClean([recording])
    // "At the palace…" and the second "Marco learned…" are two pieces; "He served…" came straight after.
    expect(planned[2].parts).toHaveLength(2)
    expect(planned[2].seconds).toBeCloseTo(planned[2].parts.reduce((s, p) => s + p.to - p.from, 0) - CUT.blend, 5)
  })

  it('goes back a whole line when the reader does', () => {
    const recording = record({ stumbles: [{ sentence: 3, after: 3, pause: 1, backTo: 2 }] })
    expectClean([recording])
  })

  it.each([41, 42, 43, 44, 45, 46])('holds with stumbles all over the place (seed %i)', (seed) => {
    const random = seeded(seed)
    const stumbles = [1, 3, 4, 6].map(sentence => ({ sentence, after: 1 + Math.floor(random() * 4), pause: 0.5 + random() * 0.8 }))
    expectClean([record({ stumbles, random }, { lag: [0.15, 0.8], random })])
  })

  it('says so when a restart came without a pause to cut in', () => {
    const recording = record({ stumbles: [{ sentence: 2, after: 5, pause: 0 }] })
    const [, second] = plans([recording])
    expect(second.missing).toEqual([])
    expect(second.parts[0].soft).toBe(true)
  })
})

describe('a line recorded again later', () => {
  it('takes the later recording for that line and keeps the rest', () => {
    const first = record()
    const again = record({ from: 2, until: 4, lead: 1.2 })
    const planned = expectClean([first, again])
    expect(planned.map(p => p.parts.map(part => part.run))).toEqual([[0], [1], [0]])
  })

  it('joins takes from two recordings inside one line', () => {
    const first = record()
    const again = record({ from: 5, until: 6 })
    const planned = expectClean([first, again])
    expect(planned[2].parts.map(part => part.run)).toEqual([0, 1, 0])
  })
})

describe('reading by key', () => {
  /** The reader presses a key as each sentence ends: a little after its last word, now and then a little before. */
  const byKey = (reaction) => (matcher, said) => {
    for (const each of said.reads) {
      if (each.complete) matcher.mark(each.t1 + reaction(each))
      else matcher.seek(each.sentence, each.t1 + 0.4)
    }
  }

  it('cuts in the pause the key was pressed in', () => {
    expectClean([record({}, {}, byKey(() => 0.25))])
  })

  it('forgives a key pressed just before the last word ends', () => {
    expectClean([record({}, {}, byKey(() => -0.15))])
  })

  it('takes the second try when a sentence is started again by key', () => {
    const recording = record({ stumbles: [{ sentence: 4, after: 3, pause: 1 }] }, {}, byKey(() => 0.3))
    const planned = expectClean([recording])
    expect(recording.run.visits.map(v => [v.sentence, v.done])).toContainEqual([4, true])
    expect(planned[2].parts).toHaveLength(1)
  })
})

describe('what is not there', () => {
  it('names the sentences of a line nobody read to the end', () => {
    const recording = record({ until: 4 })
    const planned = plans([recording])
    expect(planned[0].missing).toEqual([])
    expect(planned[2]).toEqual({ parts: [], missing: [4, 5, 6], seconds: 0 })
  })

  it('names the one sentence that was skipped', () => {
    const recording = record({ skip: [5] })
    expect(plans([recording])[2].missing).toEqual([5])
  })
})

describe('the file of a line', () => {
  const recording = record({ stumbles: [{ sentence: 5, after: 4, pause: 0.7 }] })
  const runs = [recording.run]
  const [first, , third] = plans([recording])

  it('is as long as its pieces, less the fade where they meet', () => {
    const { samples, sampleRate } = renderLine(third, runs)
    expect(sampleRate).toBe(RATE)
    expect(Math.abs(samples.length / RATE - third.seconds)).toBeLessThan(0.002)
  })

  it('starts and ends in silence', () => {
    const { samples } = renderLine(first, runs)
    expect(samples[0]).toBe(0)
    expect(samples[samples.length - 1]).toBe(0)
  })

  it('carries the voice through untouched', () => {
    const { samples } = renderLine(first, runs)
    const from = Math.round(first.parts[0].from * RATE)
    const middle = Math.floor(samples.length / 2)
    expect([...samples.subarray(middle, middle + 50)]).toEqual([...recording.run.samples.subarray(from + middle, from + middle + 50)])
  })

  it('keeps the room at its level through a join', () => {
    const { samples } = renderLine(third, runs)
    const join = Math.round((third.parts[0].to - third.parts[0].from) * RATE) - Math.round(CUT.blend * RATE / 2)
    const level = (at) => Math.sqrt(samples.subarray(at - 80, at + 80).reduce((sum, v) => sum + v * v, 0) / 160)
    const room = level(join - 800)
    expect(level(join)).toBeGreaterThan(room * 0.6)
    expect(level(join)).toBeLessThan(room * 1.6)
  })

  it('brings a recording made at another rate to the rate of the first', () => {
    const half = { ...recording.run, sampleRate: RATE / 2, samples: recording.run.samples.filter((_, i) => i % 2 === 0) }
    const { samples, sampleRate } = renderLine({ parts: [first.parts[0], { ...first.parts[0], run: 1 }] }, [recording.run, half])
    expect(sampleRate).toBe(RATE)
    expect(Math.abs(samples.length / RATE - (2 * (first.parts[0].to - first.parts[0].from) - CUT.blend))).toBeLessThan(0.01)
  })

  it('is empty for a line with nothing read', () => {
    expect(renderLine({ parts: [] }, runs).samples).toHaveLength(0)
  })

  it('is named by its number and its first words', () => {
    expect(fileName(script.lines[0])).toBe('01-in-1271-marco-polo-left.wav')
    expect(fileName({ index: 11, text: 'Niccolò’s “brother” — Maffeo!' }, 3)).toBe('012-niccolo-s-brother-maffeo.wav')
    expect(fileName({ index: 0, text: '…' })).toBe('01.wav')
  })
})
