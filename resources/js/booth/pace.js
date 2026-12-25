/**
 * Pace: how fast the reader is going, against how fast the lesson's narrator goes.
 *
 * The target is the narrator's own speed: GenerateSceneAudio reckons a narration at 2.6 words a
 * second, so 156 words a minute, pauses between sentences included. A long stop is not slow
 * reading, so any silence past `idle` seconds is left out of the sum.
 *
 * Pure: the booth passes the times.
 */

export const PACE = {
  target: 156,   // words a minute: the narrator's 2.6 words a second
  band: 0.12,    // this far either side still reads as "on pace"
  window: 10,    // seconds of reading the figure looks back over
  idle: 1.2,     // a silence longer than this is a stop, not pace
  least: 4,      // seconds of reading before there is a figure at all: a recogniser reports in
                 // bursts, and two seconds of that says "slower" to a reader who is on pace
}

export function createPace (tune = PACE) {
  let steps = []   // { t, words, seconds } : words read in `seconds` of reading, ending at t
  let last = null

  const trim = (t) => { while (steps.length && steps[0].t < t - tune.window) steps.shift() }

  return {
    /** The reader stands at `position` at second `t`. A move back (a restart) starts the count again. */
    at (t, position) {
      if (last && position > last.position) {
        // A recogniser that catches up eight words at once has not heard eight words in that moment.
        const seconds = Math.min(tune.idle, Math.max(0, t - last.t))
        steps.push({ t, words: position - last.position, seconds })
      }
      if (!last || position !== last.position) last = { t, position }
      trim(t)
    },

    /** Reading by key: a whole sentence of `words` took `seconds` of voice. */
    span (t, words, seconds) {
      if (words > 0 && seconds > 0) steps.push({ t, words, seconds })
      trim(t)
    },

    /** The reader stopped or was moved: what comes next is not timed against what came before. */
    rest (t) { last = last ? { t, position: last.position } : null },

    /** @returns {number|null} words a minute over the last few seconds of reading, or null: too little to say */
    wordsPerMinute (t) {
      trim(t)
      let words = 0
      let seconds = 0
      for (const step of steps) { words += step.words; seconds += step.seconds }
      return seconds >= tune.least ? Math.round(words / seconds * 60) : null
    },

    reset () { steps = []; last = null },
  }
}

/** -1 slow, 0 on pace, 1 fast; null when there is no figure. */
export function paceVerdict (wordsPerMinute, tune = PACE) {
  if (wordsPerMinute === null) return null
  if (wordsPerMinute < tune.target * (1 - tune.band)) return -1
  if (wordsPerMinute > tune.target * (1 + tune.band)) return 1
  return 0
}

/** Where a marker for `wordsPerMinute` sits on a gauge that runs from half the target to one and a half times it: 0..1. */
export function paceMark (wordsPerMinute, tune = PACE) {
  if (wordsPerMinute === null) return 0.5
  return Math.max(0, Math.min(1, (wordsPerMinute / tune.target - 0.5)))
}
