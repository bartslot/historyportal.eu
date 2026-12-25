/**
 * A reader and a recogniser that do not exist: the booth's stand-ins for a voice and for Web Speech,
 * which no test runner (and no headless browser) has. Both are driven by a seeded random source, so
 * a run that fails once fails every time.
 *
 *   read()       the script said aloud: every word with the second it starts and ends, the pauses a
 *                narrator leaves, and the stumbles asked for ("stops after four words of sentence 2
 *                and says it again")
 *   recognise()  that speech as a recogniser reports it: the breath so far, a little late, some
 *                words wrong, dropped or written as two, the newest word sometimes rewritten a
 *                moment later, and a final text once a pause has closed the breath
 */

/** mulberry32: a small seeded random source, 0..1. */
export function seeded (seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6D2B79F5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const NONSENSE = ['banana', 'window', 'mister', 'carpet', 'yellow', 'under', 'forty', 'garden', 'pocket', 'simple']

/**
 * @param {object} script  from buildScript()
 * @param {object} how
 * @param {number} [how.wordsPerSecond]
 * @param {number} [how.sentencePause]  seconds of silence after a sentence
 * @param {number} [how.linePause]      ...after the last sentence of a line
 * @param {number} [how.lead]           silence before the first word
 * @param {Array<{sentence: number, after: number, backTo?: number, pause?: number, aside?: string}>} [how.stumbles]
 *        stop after `after` words of `sentence`, wait `pause` seconds (0: in the same breath), maybe
 *        say `aside` ("sorry"), and start again at sentence `backTo` (default: the same sentence)
 * @param {number[]} [how.skip]         sentences the reader leaves out
 * @param {number} [how.from]           the sentence to start at
 * @param {number} [how.until]          stop before this sentence
 * @returns {{ spoken: Array<{word: number|null, said: string, t0: number, t1: number}>, reads: object[], duration: number }}
 */
export function read (script, how = {}) {
  const {
    wordsPerSecond = 2.6, sentencePause = 0.55, linePause = 1.0, lead = 0.8, stumbles = [], skip = [],
    from = 0, until = script.sentences.length, random = seeded(1),
  } = how
  const spoken = []
  const reads = []     // every time a sentence was said: { sentence, t0, t1, complete }
  const pending = stumbles.map(s => ({ pause: 0.7, ...s }))
  let t = lead

  const say = (said, word) => {
    const length = (0.55 + 0.45 * Math.min(2, said.length / 5)) / wordsPerSecond * (0.9 + 0.2 * random())
    spoken.push({ word, said, t0: t, t1: t + length * 0.92 })
    t += length
  }

  let s = from
  while (s < until) {
    if (skip.includes(s)) { s++; continue }
    const sentence = script.sentences[s]
    const stumble = pending.find(p => p.sentence === s)
    const count = stumble ? Math.min(stumble.after, sentence.wordCount) : sentence.wordCount
    const t0 = t
    for (let w = 0; w < count; w++) say(script.words[sentence.firstWord + w].norm, sentence.firstWord + w)
    reads.push({ sentence: s, t0, t1: spoken[spoken.length - 1].t1, complete: !stumble })
    if (stumble) {
      pending.splice(pending.indexOf(stumble), 1)
      t += stumble.pause
      if (stumble.aside) {
        say(stumble.aside, null)
        t += 0.5
      }
      s = stumble.backTo ?? s
      continue
    }
    const last = s === until - 1 || script.sentences[s + 1]?.line !== sentence.line
    t += last ? linePause : sentencePause
    s++
  }
  return { spoken, reads, duration: t + 0.5 }
}

/**
 * @param {Array<{word: number|null, said: string, t0: number, t1: number}>} spoken
 * @param {object} how
 * @param {number[]} [how.lag]       [least, most] seconds between a word ending and it being reported
 * @param {number} [how.wrong]       share of words written as another word
 * @param {number} [how.dropped]     share of words not written at all
 * @param {number} [how.split]       share of longer words written as two
 * @param {number} [how.rewritten]   share of words first written wrong and put right one report later
 * @param {number} [how.closeAfter]  silence that closes a breath
 * @param {(said: string, word: number|null) => string|string[]|null} [how.mishear]  a fixed mishearing: return what is written instead
 * @returns {Array<{t: number, final: string, interim: string, truth: number|null}>} in time order; truth is
 *          the script word the newest report was really about
 */
export function recognise (spoken, how = {}) {
  const { lag = [0.25, 0.6], wrong = 0, dropped = 0, split = 0, rewritten = 0, closeAfter = 0.6, mishear = null, random = seeded(2) } = how
  const events = []
  let breath = []      // what has been written of this breath, as it stands now
  let lastReport = 0

  const close = (t) => {
    if (!breath.length) return
    events.push({ t, final: breath.join(' '), interim: '', truth: null })
    breath = []
  }

  for (let i = 0; i < spoken.length; i++) {
    const { word, said, t0, t1 } = spoken[i]
    if (i > 0 && t0 - spoken[i - 1].t1 >= closeAfter) close(Math.max(lastReport + 0.01, spoken[i - 1].t1 + closeAfter + 0.05))

    let written = [said]
    const fixed = mishear ? mishear(said, word) : undefined
    if (fixed !== undefined && fixed !== said) {
      written = fixed === null ? [] : [].concat(fixed)
    } else if (random() < dropped) {
      written = []
    } else if (random() < wrong) {
      written = [NONSENSE[Math.floor(random() * NONSENSE.length)]]
    } else if (said.length >= 7 && random() < split) {
      const at = 3 + Math.floor(random() * (said.length - 5))
      written = [said.slice(0, at), said.slice(at)]
    }
    if (!written.length) continue

    const t = Math.max(lastReport + 0.01, t1 + lag[0] + random() * (lag[1] - lag[0]))
    if (written.length === 1 && written[0] === said && random() < rewritten) {
      // First a guess, then the word.
      events.push({ t: t - 0.005, final: '', interim: [...breath, NONSENSE[Math.floor(random() * NONSENSE.length)]].join(' '), truth: null })
    }
    breath.push(...written)
    events.push({ t, final: '', interim: breath.join(' '), truth: word })
    lastReport = t
  }
  const end = spoken.length ? spoken[spoken.length - 1].t1 : 0
  close(Math.max(lastReport + 0.01, end + closeAfter + 0.05))
  return events
}

/** Play a list of recogniser events into a matcher; returns what the matcher said after each. */
export function listen (matcher, events) {
  return events.map(event => ({ event, now: matcher.hear(event) }))
}
