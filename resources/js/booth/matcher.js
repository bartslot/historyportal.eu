/**
 * The script matcher: where in the script is the reader, given what a recogniser thinks it heard?
 *
 * A recogniser hands over the breath it is listening to again and again, each time a little longer
 * and sometimes rewritten ("mark" becomes "Marco Polo"). So nothing is matched word by word as it
 * arrives. Every time, the whole breath is laid along the script again from where the last breath
 * ended (the anchor), and the cheapest way to explain it wins:
 *
 *   read    a heard word stands where a script word is: the same, nearly the same, or another word
 *   extra   a heard word the script does not have ("uh", a repeat, a name written as two words)
 *   skip    a script word the recogniser never wrote
 *   jump    the reader went back to the start of a sentence to say it again, or on to a later one
 *
 * Out of that walk come the position (the next word to read) and the visits: every time a sentence
 * was read, when its first and last word were heard, whether it was read to the end, and whether it
 * followed the sentence before it in one go. The visits are what the booth cuts the recording by.
 *
 *   visit  { id, sentence, tFirst, tLast, tDone, done, follows, jump, startBy, endBy, tail, heard, said }
 *          follows: the id of the visit of the sentence before, when this one came straight after
 *          jump: it began by going back or on, not by reading on     tail: last words nobody heard
 *          startBy / endBy: 'voice' (a word was heard, a little late) or 'key' (a key was pressed)
 *
 * Pure: no microphone, no recogniser, no clock. Times are whatever the caller passes, in seconds.
 * The numbers in MATCH are guesses until a real voice has read to it. The booth saves all the
 * matcher was told with each recording (in its log, booth-….json), so a reading that lost its place
 * can be heard again here, with other numbers: replay().
 */
import { heardWords, sentenceEnd } from './script.js'

export const MATCH = {
  extra: 0.7,           // a heard word that is not in the script
  other: 1.0,           // a heard word standing where a different script word is
  near: 0.55,           // ...that is half like it
  close: 0.15,          // ...that is it but for a letter: "they" for "the" still counts, a little less
  looseOther: 0.6,      // anything standing in for a year or numeral: a little under `extra`, and no
                        // lower, or any stray word would rather be a year than be nothing
  skip: 0.6,            // the first script word the recogniser never wrote
  skipMore: 0.35,       // every next one in the same gap
  looseSkip: 0.1,       // a year or numeral nobody wrote
  again: 1.6,           // back to the start of a sentence in the middle of a phrase
  againFresh: 0.9,      // the same as the first thing after a pause, where restarts happen
  againHere: 0.65,      // ...and to the start of the very sentence the pause fell in: one repeated
                        // first word is a restart there (just under `extra`), yet reading on over
                        // one dropped word (`skip`) stays the cheaper story
  onward: 2.4,          // on to the start of a later sentence in the middle of a phrase
  onwardFresh: 1.4,     // the same after a pause
  farther: 0.2,         // per sentence a jump goes beyond the nearest one
  pause: 0.7,           // a word reported this long after the one before it came after a pause
  backSentences: 3,     // how far back a restart may go, counted from the sentence being read
  aheadSentences: 2,    // how many whole sentences a reader may leave out
  aheadWords: 14,       // how far past the expected place the search looks
  settleAt: 40,         // a breath this many words long is settled...
  settleKeep: 20,       // ...up to its last this-many words
  tailWords: 2,         // a sentence counts as read when a pause falls this close to its end
  tailGarbled: 4,       // ...or this close, with as many unrecognised words said as it had left
  heardShare: 0.3,      // a sentence was read when this share of its words was recognised
  saidShare: 0.6,       // ...and this share was said at all: recognised, misheard or garbled
}

const FAR = 1e9
const START = 0
const READ = 1        // one heard word, one script word
const READ_SPLIT = 2  // two heard words, one script word: "zijde route" for "zijderoute"
const READ_JOINED = 3 // one heard word, two script words
const EXTRA = 4
const FROM_READING = 1
const FROM_GAP = 2

/** How many letters may differ before two words stop being the same word to the ear. */
const allowance = (longest) => (longest <= 3 ? 0 : longest <= 5 ? 1 : longest <= 8 ? 2 : 3)

/** Edit distance, given up on once it passes `limit`. */
export function distance (a, b, limit = Infinity) {
  if (a === b) return 0
  if (Math.abs(a.length - b.length) > limit) return limit + 1
  let previous = new Array(b.length + 1)
  let current = new Array(b.length + 1)
  for (let y = 0; y <= b.length; y++) previous[y] = y
  for (let x = 1; x <= a.length; x++) {
    current[0] = x
    let best = current[0]
    for (let y = 1; y <= b.length; y++) {
      const swap = previous[y - 1] + (a.charCodeAt(x - 1) === b.charCodeAt(y - 1) ? 0 : 1)
      current[y] = Math.min(swap, previous[y] + 1, current[y - 1] + 1)
      if (current[y] < best) best = current[y]
    }
    if (best > limit) return limit + 1
    const spare = previous
    previous = current
    current = spare
  }
  return previous[b.length]
}

/** 2: the same word to the ear. 1: half like it. 0: another word. */
export function alike (heard, word) {
  if (heard === word) return 2
  const longest = Math.max(heard.length, word.length)
  const allowed = allowance(longest)
  const half = Math.ceil(longest / 2)
  const apart = distance(heard, word, half)
  if (apart <= allowed) return 2
  if (longest >= 4 && apart <= half) return 1
  return 0
}

/**
 * One word written as two, or two as one: "zijde route" for "zijderoute", "handelsroute" for
 * "handels route". Much stricter than alike(): with its allowance "father and" would pass for
 * "father", and every sentence would lag a word behind.
 */
export function joined (glued, word) {
  if (glued === word) return true
  return Math.max(glued.length, word.length) >= 8 && distance(glued, word, 1) <= 1
}

/**
 * Lay `heard` along the script from `anchor` and return the cheapest walk as steps, in order.
 *
 * @param {object} script   from buildScript()
 * @param {string[]} heard  folded words of the breath
 * @param {number} anchor   the position the breath starts from
 * @param {boolean|boolean[]} fresh  which heard words came after a pause (restarts happen there):
 *        one flag per word, or one flag for the first word alone
 * @param {number|null} near  where the reader stood a moment ago: of two equally cheap walks the
 *        one that ends closer to it wins, so the text does not leap on a coincidence
 * @returns {{ steps: object[], cost: number }}
 */
export function align (script, heard, anchor, fresh = true, tune = MATCH, near = null) {
  const afterPause = Array.isArray(fresh) ? fresh : [fresh]
  const words = script.words
  const total = words.length
  const m = heard.length
  if (!total) return { steps: [], cost: 0 }

  // The search reaches back as far as a restart may go: from the sentence being read, which at
  // the seam between two sentences is the one just finished.
  const beingRead = words[Math.max(0, Math.min(anchor, total) - 1)].sentence
  const lo = script.sentences[Math.max(0, beingRead - tune.backSentences)].firstWord
  const hi = Math.min(total, anchor + m + tune.aheadWords)
  const width = hi - lo + 1
  const starts = []
  for (const sentence of script.sentences) {
    if (sentence.firstWord >= lo && sentence.firstWord < hi) starts.push(sentence.firstWord - lo)
  }

  // reading[i][x]: the cheapest way to have explained i heard words and stand at position lo + x,
  // arriving by a heard word or a jump. gap[i][x]: the same, arriving by skipping script words.
  const reading = []
  const gap = []
  const how = []       // the heard-word move into reading[i][x]
  const jumped = []    // the position a jump into reading[i][x] came from, or -1
  const gapFrom = []
  for (let i = 0; i <= m; i++) {
    reading.push(new Float64Array(width).fill(FAR))
    gap.push(new Float64Array(width).fill(FAR))
    how.push(new Uint8Array(width))
    jumped.push(new Int32Array(width).fill(-1))
    gapFrom.push(new Uint8Array(width))
  }
  const before = new Float64Array(width)   // the row as reading left it, before any jump

  const settle = (i) => {
    const row = reading[i]
    before.set(row)
    // Jumps. A jump out of a gap or out of another jump is never cheaper than one straight from
    // where the reading stood, so only those places are sources. How far a jump goes is counted
    // in sentences from the one being read: the sentence of the last word passed.
    const paused = afterPause[i] === true
    for (const x of starts) {
      const target = words[lo + x].sentence
      // Back: say it again.
      for (let from = x + 1; from < width; from++) {
        const far = words[lo + from - 1].sentence - target
        if (far > tune.backSentences) break
        if (before[from] >= FAR) continue
        const cost = before[from] + (paused ? (far === 0 ? tune.againHere : tune.againFresh) : tune.again) + far * tune.farther
        if (cost < row[x]) { row[x] = cost; jumped[i][x] = from }
      }
      // On: the rest of this sentence, or a whole sentence or two, left out.
      for (let from = x - 1; from >= 0; from--) {
        const far = target - (lo + from > 0 ? words[lo + from - 1].sentence : -1) - 1
        if (far > tune.aheadSentences) break
        if (before[from] >= FAR) continue
        const cost = before[from] + (paused ? tune.onwardFresh : tune.onward) + Math.max(0, far) * tune.farther
        if (cost < row[x]) { row[x] = cost; jumped[i][x] = from }
      }
    }
    // Gaps: script words nobody wrote. The first costs more than the ones after it, so a recogniser
    // that drops six words in a row is caught up with after a few matches, not after six.
    const skipped = gap[i]
    for (let x = 0; x < width - 1; x++) {
      const loose = words[lo + x].loose
      const fromReading = row[x] + (loose ? tune.looseSkip : tune.skip)
      const fromGap = skipped[x] + (loose ? tune.looseSkip : tune.skipMore)
      if (fromReading <= fromGap) {
        if (fromReading < skipped[x + 1]) { skipped[x + 1] = fromReading; gapFrom[i][x + 1] = FROM_READING }
      } else if (fromGap < skipped[x + 1]) {
        skipped[x + 1] = fromGap; gapFrom[i][x + 1] = FROM_GAP
      }
    }
  }

  const at = (i, x) => Math.min(reading[i][x], gap[i][x])
  const price = (heardWord, word) => {
    const same = alike(heardWord, word.norm)
    const cost = heardWord === word.norm ? 0 : same === 2 ? tune.close : same === 1 ? tune.near : tune.other
    return word.loose && same !== 2 ? Math.min(cost, tune.looseOther) : cost
  }

  reading[0][anchor - lo] = 0
  settle(0)
  for (let i = 1; i <= m; i++) {
    const row = reading[i]
    const word = heard[i - 1]
    for (let x = 0; x < width; x++) {
      const j = lo + x
      // The word is read where the script has one.
      if (x >= 1) {
        const from = at(i - 1, x - 1)
        if (from < FAR) {
          const cost = from + price(word, words[j - 1])
          if (cost < row[x]) { row[x] = cost; how[i][x] = READ }
        }
        if (i >= 2 && words[j - 1].norm.length >= 5) {
          const from2 = at(i - 2, x - 1)
          if (from2 < row[x] && joined(heard[i - 2] + word, words[j - 1].norm)) { row[x] = from2; how[i][x] = READ_SPLIT }
        }
      }
      if (x >= 2 && word.length >= 5) {
        const from = at(i - 1, x - 2)
        if (from < row[x] && joined(word, words[j - 2].norm + words[j - 1].norm)) { row[x] = from; how[i][x] = READ_JOINED }
      }
      // Or it is not in the script at all.
      const stay = at(i - 1, x)
      if (stay < FAR && stay + tune.extra < row[x]) { row[x] = stay + tune.extra; how[i][x] = EXTRA }
    }
    settle(i)
  }

  // The end: the cheapest place to stand with every heard word explained. A trailing gap is never
  // the answer (it only adds cost), so only reading[] is looked at. A tie goes to the place nearest
  // to where the reader stood a moment ago, and failing that to the earlier one.
  const stood = (near ?? anchor) - lo
  let end = 0
  for (let x = 1; x < width; x++) {
    const gain = reading[m][end] - reading[m][x]
    if (gain > 1e-9 || (gain > -1e-9 && Math.abs(x - stood) < Math.abs(end - stood))) end = x
  }
  const cost = reading[m][end]
  if (cost >= FAR) return { steps: [], cost: FAR }

  // Walk back.
  const steps = []
  let i = m
  let x = end
  let inGap = false
  let asSource = false
  for (let guard = (m + 2) * (width + 2) * 2; guard > 0; guard--) {
    if (inGap) {
      steps.push({ type: 'skip', word: lo + x - 1, uses: 0 })
      inGap = gapFrom[i][x] === FROM_GAP
      x--
      asSource = false
      continue
    }
    if (!asSource && jumped[i][x] >= 0) {
      steps.push({ type: 'jump', from: lo + jumped[i][x], to: lo + x, heard: i, uses: 0 })
      x = jumped[i][x]
      asSource = true
      continue
    }
    const move = how[i][x]
    if (move === START) break
    // Where the move came from, and whether that place was reached by reading or through a gap.
    const land = (pi, px) => {
      i = pi
      x = px
      inGap = gap[i][x] < reading[i][x]
      asSource = false
    }
    if (move === READ) {
      steps.push({ type: 'read', word: lo + x - 1, heard: i - 1, uses: 1, cost: price(heard[i - 1], words[lo + x - 1]) })
      land(i - 1, x - 1)
    } else if (move === READ_SPLIT) {
      steps.push({ type: 'read', word: lo + x - 1, heard: i - 1, uses: 2, cost: 0 })
      land(i - 2, x - 1)
    } else if (move === READ_JOINED) {
      steps.push({ type: 'read', word: lo + x - 1, heard: i - 1, uses: 0, cost: 0 })
      steps.push({ type: 'read', word: lo + x - 2, heard: i - 1, uses: 1, cost: 0 })
      land(i - 1, x - 2)
    } else {
      steps.push({ type: 'extra', at: lo + x, heard: i - 1, uses: 1 })
      land(i - 1, x)
    }
  }
  steps.reverse()
  return { steps, cost }
}

const copy = (state) => ({ ...state, closed: state.closed.slice(), open: state.open ? { ...state.open } : null })

/**
 * @param {object} script  from buildScript()
 * @param {{ start?: number, tune?: object }} options  start: the sentence the reader begins at
 */
export function createMatcher (script, { start = 0, tune = MATCH } = {}) {
  const sentences = script.sentences
  const words = script.words

  // What is settled: everything up to the last pause the recogniser closed a breath at.
  let settled = {
    pos: sentences[start]?.firstWord ?? 0,
    closed: [],        // visits that ended: read to the end, or left unfinished
    open: null,        // the visit being read
    flow: null,        // the visit that ended just now, if the next sentence follows it in one go
    jumped: start > 0, // the next visit begins with a jump (or the booth's own move)
    nextId: 1,
  }
  // The breath being heard: rewritten by the recogniser until it is final.
  let heard = []
  let seenAt = []
  let dropped = 0      // words at the front of this breath that are already settled or seeked past
  let fresh = true
  let tentative = copy(settled)
  let lastHeard = ''
  let lastMark = null

  const close = (state, done) => {
    const visit = state.open
    if (!visit) return
    visit.done = done
    state.closed.push(visit)
    state.open = null
    state.flow = done ? visit : null
  }

  /** The position moved to `pos`; if that passes the end of the open sentence, the visit ends. */
  const moveTo = (state, pos, t) => {
    state.pos = pos
    const visit = state.open
    if (!visit) return
    const sentence = sentences[visit.sentence]
    if (pos < sentenceEnd(sentence)) return
    // Read, or mostly skipped? A recogniser that garbles a sentence still writes about as many
    // words as it has; a reader who jumps over half of it does not say them.
    const heardEnough = visit.heard >= Math.max(1, Math.ceil(sentence.wordCount * tune.heardShare))
    const saidEnough = visit.said >= Math.ceil(sentence.wordCount * tune.saidShare)
    if (heardEnough && saidEnough) {
      visit.tDone = t ?? visit.tLast
      visit.tail = sentenceEnd(sentence) - 1 - visit.lastWord
      close(state, true)
    } else {
      close(state, false)
    }
  }

  const walk = (state, steps, times) => {
    for (const step of steps) {
      if (step.type === 'jump') {
        close(state, false)
        state.pos = step.to
        state.flow = null
        state.jumped = true
      } else if (step.type === 'extra') {
        // Not in the script. Inside a sentence it is most likely a word of it, misheard; before
        // one ("sorry", then the restart) it belongs to no visit and stays out of the take.
        if (state.open) state.open.said++
      } else if (step.type === 'skip') {
        moveTo(state, step.word + 1, null)
      } else {
        const t = times[step.heard] ?? null
        const sentence = words[step.word].sentence
        if (state.open && state.open.sentence !== sentence) close(state, false)
        if (!state.open) {
          const flow = state.flow && state.flow.sentence === sentence - 1 && !state.jumped ? state.flow.id : null
          state.open = {
            id: state.nextId++, sentence, tFirst: t, tLast: t, tDone: null, done: false,
            heard: 0, said: 0, lastWord: step.word, tail: 0, follows: flow, jump: state.jumped, startBy: 'voice', endBy: 'voice',
          }
          state.jumped = false
        }
        state.open.tLast = t
        state.open.lastWord = step.word
        if (step.uses) state.open.said += step.uses
        if (step.cost < tune.other) state.open.heard++
        moveTo(state, step.word + 1, t)
      }
    }
  }

  /**
   * A pause this close to the end of a sentence: the recogniser lost the tail, the reader did not.
   * `garbled` is how many unrecognised words the breath ended on; when that is about what the
   * sentence had left, those were its last words.
   */
  const settleTail = (state, garbled = 0) => {
    const visit = state.open
    if (!visit) return
    const sentence = sentences[visit.sentence]
    const left = sentenceEnd(sentence) - state.pos
    if (left <= 0) return
    const close = left <= Math.min(tune.tailWords, Math.floor(sentence.wordCount / 4))
    const said = garbled > 0 && left <= tune.tailGarbled && Math.abs(garbled - left) <= 1
    if (close || said) moveTo(state, sentenceEnd(sentence), null)
  }

  /** The unrecognised words a walk ends on. */
  const trailing = (steps) => {
    let n = 0
    for (let k = steps.length - 1; k >= 0 && steps[k].type === 'extra'; k--) n++
    return n
  }

  const take = (text, t) => {
    const all = heardWords(text)
    heard = all.slice(Math.min(dropped, all.length))
    for (let i = seenAt.length; i < heard.length; i++) seenAt.push(t)
    seenAt.length = heard.length
    if (heard.length) lastHeard = heard.slice(-8).join(' ')
  }

  const snapshot = () => ({
    pos: tentative.pos,
    sentence: tentative.open ? tentative.open.sentence : words.length ? words[Math.min(tentative.pos, words.length - 1)].sentence : -1,
    finished: tentative.pos >= words.length,
    heard: lastHeard,
    visits: tentative.open ? [...tentative.closed, tentative.open] : tentative.closed,
  })

  /** Which words of the breath came after a pause: the first, and any reported long after the one before. */
  const pauses = () => seenAt.map((t, i) => (i === 0 ? fresh : t - seenAt[i - 1] >= tune.pause))

  const newBreath = () => {
    heard = []
    seenAt = []
    dropped = 0
    fresh = true
  }

  /** The booth steps in mid-breath: what was heard so far counts, the rest of the breath does not. */
  const cutBreath = () => {
    if (heard.length) walk(settled, align(script, heard, settled.pos, pauses(), tune).steps, seenAt)
    dropped += heard.length
    heard = []
    seenAt = []
    fresh = true
  }

  return {
    /**
     * What the recogniser thinks now.
     * @param {{ final?: string, interim?: string, t: number }} said  final: a breath it will not
     *        change any more. interim: the breath it is still listening to, whole, every time.
     */
    hear ({ final = '', interim = '', t }) {
      if (final) {
        take(final, t)
        const { steps } = align(script, heard, settled.pos, pauses(), tune)
        walk(settled, steps, seenAt)
        settleTail(settled, trailing(steps))
        newBreath()
      }
      take(interim, t)
      if (heard.length > tune.settleAt) {
        // A very long breath: settle its beginning, so the work per update stays small.
        const count = heard.length - tune.settleKeep
        const { steps } = align(script, heard, settled.pos, pauses(), tune)
        const firm = []
        let used = 0
        for (const step of steps) {
          if (used + step.uses > count) break
          firm.push(step)
          used += step.uses
        }
        walk(settled, firm, seenAt)
        heard = heard.slice(used)
        seenAt = seenAt.slice(used)
        dropped += used
        fresh = false
      }
      const stood = tentative.pos
      tentative = copy(settled)
      if (heard.length) walk(tentative, align(script, heard, settled.pos, pauses(), tune, stood).steps, seenAt)
      return snapshot()
    },

    /** The booth moves the reader to the start of a sentence: a click, an arrow key, "again". */
    seek (sentence, t) {
      cutBreath()
      close(settled, false)
      settled.pos = sentences[sentence]?.firstWord ?? words.length
      settled.flow = null
      settled.jumped = true
      lastMark = t
      tentative = copy(settled)
      return snapshot()
    },

    /** Reading by key: "that was the sentence", pressed as its last word ends. */
    mark (t) {
      cutBreath()
      if (settled.pos >= words.length) {
        tentative = copy(settled)
        return snapshot()
      }
      const sentence = words[settled.pos].sentence
      if (settled.open && settled.open.sentence !== sentence) close(settled, false)
      if (!settled.open) {
        const flow = settled.flow && settled.flow.sentence === sentence - 1 && !settled.jumped ? settled.flow.id : null
        settled.open = {
          id: settled.nextId++, sentence, tFirst: lastMark ?? 0, tLast: t, tDone: null, done: false,
          heard: 0, said: 0, lastWord: sentenceEnd(sentences[sentence]) - 1, tail: 0, follows: flow, jump: settled.jumped, startBy: 'key', endBy: 'key',
        }
        settled.jumped = false
      }
      settled.open.tLast = t
      settled.open.tDone = t
      settled.open.endBy = 'key'
      settled.pos = sentenceEnd(sentences[sentence])
      close(settled, true)
      lastMark = t
      tentative = copy(settled)
      return snapshot()
    },

    /** The recording ends: what was being read stays unfinished unless a pause had closed it. */
    stop () {
      let garbled = 0
      if (heard.length) {
        const { steps } = align(script, heard, settled.pos, pauses(), tune)
        walk(settled, steps, seenAt)
        garbled = trailing(steps)
        newBreath()
      }
      settleTail(settled, garbled)
      close(settled, false)
      tentative = copy(settled)
      return snapshot()
    },

    now: snapshot,
  }
}

/**
 * A saved recording, heard again: what the recogniser reported and which keys were pressed, in the
 * order they came, run through a new matcher. Away from the microphone, this is how to find out why
 * a reading lost its place, and whether other numbers would have kept it.
 *
 * @param {object} script  from buildScript(), of the script that was read
 * @param {{ from?: number, events?: Array<{ t: number, final?: string, interim?: string, mark?: boolean, seek?: number }> }} recording
 *        one of the `recordings` in the booth's log
 * @returns {{ pos: number, visits: object[] }} as the matcher stood when the recording ended; its
 *          times are those of the events, so `late` seconds ahead of the visits in the log
 */
export function replay (script, recording, tune = MATCH) {
  const matcher = createMatcher(script, { start: recording.from ?? 0, tune })
  for (const event of recording.events ?? []) {
    if (event.seek !== undefined) matcher.seek(event.seek, event.t)
    else if (event.mark) matcher.mark(event.t)
    else matcher.hear(event)
  }
  return matcher.stop()
}
