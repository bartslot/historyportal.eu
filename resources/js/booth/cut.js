/**
 * From a recording to one file per line.
 *
 * The matcher knows which sentence was read when, but only as a recogniser knows it: a little
 * late. The recording knows exactly where the voice stops, but not what was said. So a cut is never
 * made at a time the matcher gives. It is made in a pause, and the matcher's times only say which:
 *
 *   a sentence starts   in the pause that ends closest to when its first word must have been said
 *   a sentence ends     in the pause that starts closest to when its last word must have ended
 *   a key press         points at the pause it fell in, or the nearest one
 *
 * "Must have been said" is the time the word was heard, less the recogniser's delay. Nobody knows
 * that delay beforehand (a recogniser in the cloud is slower than one on the laptop), so every
 * recording measures its own: wherever only one pause can be meant, the distance from that pause to
 * the heard time is a sample, and the middle one is the delay. See lagOf().
 *
 * Sentences of a line that were read in one go are never cut apart: what lies between them is the
 * reader's own timing. Only where a later take replaces an earlier one are two pieces joined, room
 * tone faded into room tone.
 *
 * Pure: visits, pauses and samples in, samples out.
 */
import { quietest } from './pauses.js'

export const CUT = {
  lagLeast: 0.1,    // a word is reported at least this long after it was said...
  lagMost: 2.0,     // ...and at most this long: the stretch a delay is measured in
  onsetLag: 0.6,    // from a sentence starting to its first word being reported, until it is measured
  endLag: 0.35,     // from a sentence ending to its last word being reported, until it is measured
  spread: 0.7,      // how far from where it is expected a pause may be and still be the one meant
  samples: 3,       // this many clear cases make a measurement
  slow: 0.4,        // per last word nobody heard: how much later the sentence really ended
  keyReach: 1.5,    // a key press points at the pause within this many seconds of it
  head: 0.15,       // room kept before the first word of a file...
  tail: 0.3,        // ...and after its last
  joinHead: 0.12,   // room kept before a take that is joined on...
  joinTail: 0.22,   // ...and after the take it is joined to
  blend: 0.03,      // the two rooms fade into each other over this long
  fadeIn: 0.005,
  fadeOut: 0.02,
  least: 0.15,      // a piece shorter than this is a wrong cut, not a sentence
}

/**
 * The take of every sentence: its last complete read, from the latest recording that has one.
 *
 * @param {Array<{ visits: object[] }>} runs  the recordings, oldest first
 * @returns {Array<{ run: number, visit: object }|null>} per sentence
 */
export function pickTakes (runs, script) {
  return script.sentences.map((sentence) => {
    for (let r = runs.length - 1; r >= 0; r--) {
      let best = null
      for (const visit of runs[r].visits) {
        if (visit.done && visit.sentence === sentence.index && (!best || visit.tDone >= best.tDone)) best = visit
      }
      if (best) return { run: r, visit: best }
    }
    return null
  })
}

const length = (pause) => pause.end - pause.start
const middle = (pause) => (pause.start + pause.end) / 2
const median = (values) => [...values].sort((a, b) => a - b)[Math.floor((values.length - 1) / 2)]

/**
 * The recogniser's delay in one recording, measured from the recording itself.
 *
 * @returns {{ onset: number|null, end: number|null }} seconds from a sentence starting to its first
 *          word being reported, and from it ending to its last word being reported; null where the
 *          recording has too few clear cases to say
 */
export function lagOf (run, tune = CUT) {
  const onsets = []
  const ends = []
  for (const visit of run.visits) {
    if (visit.startBy === 'voice') {
      const meant = run.pauses.filter(pause => pause.end >= visit.tFirst - tune.lagMost && pause.end <= visit.tFirst - tune.lagLeast)
      if (meant.length === 1) onsets.push(visit.tFirst - meant[0].end)
    }
    if (visit.done && visit.endBy === 'voice' && visit.tail === 0) {
      const meant = run.pauses.filter(pause => pause.start >= visit.tLast - tune.lagMost && pause.start <= visit.tLast)
      if (meant.length === 1) ends.push(visit.tLast - meant[0].start)
    }
  }
  return {
    onset: onsets.length >= tune.samples ? median(onsets) : null,
    end: ends.length >= tune.samples ? median(ends) : null,
  }
}

/** The delays to cut a run by: its own, or else those of the latest recording that could measure them. */
function lagFor (runs, r, tune) {
  const lag = { onset: null, end: null }
  for (let n = r; n >= 0 && (lag.onset === null || lag.end === null); n--) {
    const measured = runs[n].lag ?? (runs[n].lag = lagOf(runs[n], tune))
    lag.onset ??= measured.onset
    lag.end ??= measured.end
  }
  return { onset: lag.onset ?? tune.onsetLag, end: lag.end ?? tune.endLag }
}

/** The pause whose `edge` ("start" or "end") lies closest to `t`, within `reach`. */
function closest (pauses, edge, t, reach) {
  let best = null
  let bestGap = reach
  for (const pause of pauses) {
    const gap = Math.abs(pause[edge] - t)
    if (gap <= bestGap) { best = pause; bestGap = gap }
  }
  return best
}

/** The pause a key press points at: the one it fell in, or the nearest within reach. */
function pressedIn (pauses, t, reach) {
  let best = null
  let bestGap = reach
  for (const pause of pauses) {
    const gap = t < pause.start ? pause.start - t : t > pause.end ? t - pause.end : 0
    if (gap < bestGap) { best = pause; bestGap = gap }
  }
  return best
}

/** The pause a visit starts from. */
function pauseBefore (run, visit, lag, tune) {
  if (visit.startBy === 'key') return pressedIn(run.pauses, visit.tFirst, tune.keyReach)
  return closest(run.pauses, 'end', visit.tFirst - lag.onset, tune.spread)
}

/** The pause a visit ends in. */
function pauseAfter (run, visit, lag, tune) {
  if (visit.endBy === 'key') return pressedIn(run.pauses, visit.tDone, tune.keyReach)
  return closest(run.pauses, 'start', visit.tLast - lag.end + visit.tail * tune.slow, tune.spread)
}

/**
 * Where one line is cut out of the recordings.
 *
 * @param {object} line   from buildScript()
 * @param {Array} takes   from pickTakes()
 * @param {Array<{ visits: object[], pauses: object[], env: Float32Array, duration: number, lag?: object }>} runs
 *        lag is filled in here, once per recording
 * @returns {{ parts: Array<{run: number, from: number, to: number, soft: boolean}>, missing: number[], seconds: number }}
 *          parts: the pieces to join, in order. missing: sentences with no complete read (then there
 *          are no parts). soft: a cut that found no pause and was made at the quietest moment.
 */
export function planLine (line, takes, runs, tune = CUT) {
  const missing = []
  const groups = []
  let group = null
  for (let s = line.firstSentence; s < line.firstSentence + line.sentenceCount; s++) {
    const take = takes[s]
    if (!take) { missing.push(s); group = null; continue }
    if (group && group.run === take.run && take.visit.follows === group.last.id) { group.last = take.visit; continue }
    group = { run: take.run, first: take.visit, last: take.visit }
    groups.push(group)
  }
  if (missing.length) return { parts: [], missing, seconds: 0 }

  const parts = groups.map((group, n) => {
    const run = runs[group.run]
    const lag = lagFor(runs, group.run, tune)
    const opening = n === 0
    const closing = n === groups.length - 1
    let soft = false

    let from
    const before = pauseBefore(run, group.first, lag, tune)
    if (before) {
      const room = opening ? tune.head : tune.joinHead
      from = before.edge === 'start' || before.edge === 'both' ? Math.max(0, before.end - room) : Math.max(before.end - room, middle(before))
    } else {
      soft = true
      const expected = group.first.tFirst - lag.onset
      from = quietest(run.env, expected - tune.spread / 2, expected + tune.spread / 2)
    }

    let to
    const after = pauseAfter(run, group.last, lag, tune)
    if (after) {
      const room = closing ? tune.tail : tune.joinTail
      to = after.edge === 'end' || after.edge === 'both' ? Math.min(run.duration, after.start + room) : Math.min(after.start + room, middle(after))
    } else {
      soft = true
      const expected = group.last.tLast - lag.end
      to = quietest(run.env, expected - tune.spread / 2, expected + tune.spread / 2)
    }

    if (to - from < tune.least) {
      // The pauses contradict the matcher. Better a generous piece that has the sentence in it.
      soft = true
      from = Math.max(0, group.first.tFirst - lag.onset - tune.spread)
      to = Math.min(run.duration, group.last.tLast + tune.tail)
    }
    return { run: group.run, from, to, soft }
  })

  const seconds = parts.reduce((sum, part) => sum + part.to - part.from, 0) - (parts.length - 1) * tune.blend
  return { parts, missing, seconds: Math.max(0, seconds) }
}

/** Samples of one run between two times, at `rate`. A run recorded at another rate is stretched to it. */
function piece (run, from, to, rate) {
  const first = Math.max(0, Math.round(from * run.sampleRate))
  const last = Math.min(run.samples.length, Math.round(to * run.sampleRate))
  const source = run.samples.subarray(first, Math.max(first, last))
  if (run.sampleRate === rate) return source
  const out = new Int16Array(Math.round(source.length * rate / run.sampleRate))
  for (let i = 0; i < out.length; i++) {
    const at = i * run.sampleRate / rate
    const left = Math.floor(at)
    const right = Math.min(source.length - 1, left + 1)
    out[i] = Math.round(source[left] + (source[right] - source[left]) * (at - left))
  }
  return out
}

/**
 * The samples of one line: its pieces joined, each join an equal-power fade of one room into the
 * next, and a short fade at both ends of the file so it never starts or stops on a click.
 *
 * @param {{ parts: Array<{run: number, from: number, to: number}> }} plan  from planLine()
 * @param {Array<{ samples: Int16Array, sampleRate: number }>} runs
 * @returns {{ samples: Int16Array, sampleRate: number }}
 */
export function renderLine (plan, runs, tune = CUT) {
  if (!plan.parts.length) return { samples: new Int16Array(0), sampleRate: runs[0]?.sampleRate ?? 48000 }
  const rate = runs[plan.parts[0].run].sampleRate
  const pieces = plan.parts.map(part => piece(runs[part.run], part.from, part.to, rate))
  const blends = []
  for (let n = 1; n < pieces.length; n++) {
    blends.push(Math.min(Math.round(tune.blend * rate), Math.floor(pieces[n - 1].length / 2), Math.floor(pieces[n].length / 2)))
  }
  const total = pieces.reduce((sum, p) => sum + p.length, 0) - blends.reduce((sum, b) => sum + b, 0)
  const out = new Int16Array(total)

  let at = 0
  pieces.forEach((samples, n) => {
    const blend = n > 0 ? blends[n - 1] : 0
    at -= blend
    for (let i = 0; i < samples.length; i++) {
      if (i < blend) {
        const turn = (i + 0.5) / blend * Math.PI / 2
        out[at + i] = Math.round(out[at + i] * Math.cos(turn) + samples[i] * Math.sin(turn))
      } else {
        out[at + i] = samples[i]
      }
    }
    at += samples.length
  })

  const rise = Math.min(out.length, Math.round(tune.fadeIn * rate))
  for (let i = 0; i < rise; i++) out[i] = Math.round(out[i] * i / rise)
  const fall = Math.min(out.length, Math.round(tune.fadeOut * rate))
  for (let i = 0; i < fall; i++) out[out.length - 1 - i] = Math.round(out[out.length - 1 - i] * i / fall)
  return { samples: out, sampleRate: rate }
}

/** A file name for a line: its number and its first words, safe on every disk. */
export function fileName (line, width = 2) {
  const words = line.text
    .normalize('NFD').replace(/\p{M}+/gu, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean).slice(0, 5).join('-')
  const number = String(line.index + 1).padStart(width, '0')
  return (words ? `${number}-${words}` : number).slice(0, 60) + '.wav'
}
