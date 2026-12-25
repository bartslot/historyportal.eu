/**
 * The recording booth (try-out): paste a narration, read it from the screen while the text keeps
 * its place, and save one sound file per line.
 *
 *   x-data="narrationBooth({ language: 'nl', languages: ['en', 'nl', …] })"
 *
 * Three views of one page. `script`: the text and the settings. `reading`: the text large, the
 * microphone open, the words dimming as they are read. `takes`: every line with its take, to hear,
 * to read again, to save.
 *
 * What does the work is in the files beside this one, each of them pure and tested on its own:
 * script.js (lines, sentences, words), matcher.js (where the reader is), pauses.js and cut.js (one
 * piece of sound per line), pace.js, capture.js (the microphone) and recognizer.js (the browser's
 * speech recogniser). This file only joins them to the page.
 *
 * Nothing is uploaded. The recordings live in the page until they are saved to a folder.
 */
import { buildScript, guessLanguage, rareNames } from './script.js'
import { MATCH, createMatcher } from './matcher.js'
import { PAUSE, envelope, findPauses } from './pauses.js'
import { CUT, fileName, pickTakes, planLine, renderLine } from './cut.js'
import { PACE, createPace, paceMark, paceVerdict } from './pace.js'
import { encodeWav } from './wav.js'
import { LEVEL, listMicrophones, microphoneSupported, openMicrophone } from './capture.js'
import { SPEECH_LANGUAGES, createRecognizer, speechStaysLocal, speechSupported } from './recognizer.js'
import { isTypingTarget } from '../ui/keyboard.js'

export const BOOTH = {
  readingLine: 0.38,   // where the words being read sit, as a share of the screen's height
  measure: 24,         // the width of the text column, in em: about twice as many letters
  leading: 1.45,       // line height of the text
  endAfter: 1.2,       // seconds of room after the last word, then the recording stops by itself
  longest: 20 * 60,    // seconds: a recording left running stops here
  levelFloor: -60,     // dB at the empty end of the level bar
  levelFall: 1.0,      // the bar falls this much of its length a second
  voiceAbove: 12,      // dB over the room: the reader is speaking (pace when reading by key)
  begun: 0.25,         // seconds of voice in a sentence, and the reader has begun it: "Again" means this one
  quietAfter: 5,       // seconds of reading before "too quiet" may be said
  clipHold: 2,         // seconds "too loud" stays up after a clipped peak
  tick: 250,           // ms between two looks at the clock
  store: 'lp.booth',
}

const clamp = (value, least, most) => Math.max(least, Math.min(most, value))

function remembered (storage) {
  try {
    const kept = JSON.parse(storage?.getItem(BOOTH.store) ?? '{}')
    return kept && typeof kept === 'object' ? kept : {}
  } catch (_) {
    return {}
  }
}

const two = (n) => String(n).padStart(2, '0')

/**
 * 2026-12-13-153210: a moment as a file name, in the reader's own time. To the second, so two short
 * readings of the same minute, saved in one folder, keep their own files.
 */
export function stamp (when) {
  const at = new Date(when)
  return `${at.getFullYear()}-${two(at.getMonth() + 1)}-${two(at.getDate())}-${two(at.getHours())}${two(at.getMinutes())}${two(at.getSeconds())}`
}

/** m:ss */
export function clock (seconds) {
  const whole = Math.max(0, Math.round(seconds))
  return `${Math.floor(whole / 60)}:${two(whole % 60)}`
}

/**
 * Draw the script into `host`: a paragraph per line, a span per sentence, a span per word. The
 * look comes from the host's own data attributes, so the page decides it and not this file.
 * @returns {HTMLElement[]} the word spans, by chunk index
 */
function draw (host, script) {
  const look = host.dataset
  const words = []
  host.textContent = ''
  for (const line of script.lines) {
    const paragraph = document.createElement('p')
    paragraph.className = look.lineClass ?? ''
    paragraph.dataset.line = String(line.index)
    const number = document.createElement('span')
    number.className = look.numberClass ?? ''
    number.setAttribute('aria-hidden', 'true')
    number.textContent = String(line.index + 1)
    paragraph.appendChild(number)
    for (let s = line.firstSentence; s < line.firstSentence + line.sentenceCount; s++) {
      const sentence = script.sentences[s]
      const span = document.createElement('span')
      span.className = look.sentenceClass ?? ''
      span.dataset.sentence = String(s)
      for (let c = sentence.firstChunk; c < sentence.firstChunk + sentence.chunkCount; c++) {
        const word = document.createElement('span')
        word.className = look.wordClass ?? ''
        word.textContent = script.chunks[c].text
        words.push(word)
        span.append(word, ' ')
      }
      paragraph.appendChild(span)
    }
    host.appendChild(paragraph)
  }
  return words
}

let tunerOff = null
function registerTuner (recut) {
  if (tunerOff || typeof window === 'undefined' || !window.__tune?.register) return
  const page = (name, unit = '') => (v) => document.documentElement.style.setProperty(name, v + unit)
  tunerOff = window.__tune.register('Recording booth', [
    { key: 'readingLine', label: 'reading line (share of height)', min: 0.15, max: 0.6, step: 0.01, from: BOOTH },
    { key: 'measure', label: 'column width (em)', min: 14, max: 40, step: 1, from: BOOTH, also: page('--booth-measure', 'em') },
    { key: 'leading', label: 'line height', min: 1.1, max: 2, step: 0.05, from: BOOTH, also: page('--booth-leading') },
    { key: 'endAfter', label: 'stops after the last word (s)', min: 0.5, max: 4, step: 0.1, from: BOOTH },
    { key: 'head', label: 'room before a line (s)', min: 0, max: 0.6, step: 0.01, from: CUT, also: recut },
    { key: 'tail', label: 'room after a line (s)', min: 0, max: 1, step: 0.01, from: CUT, also: recut },
  ].map(({ from, also, ...control }) => ({
    ...control,
    value: from[control.key],
    apply: (v) => { from[control.key] = Number(v); also?.(Number(v)) },
  })), { tab: 'UI' }) ?? null
}

/**
 * @param {{ language?: string, languages?: string[] }} config
 * @param {object} deps  the microphone, the recogniser, the clock and the disk, so a test can hand in its own
 */
export function narrationBooth (config = {}, deps = {}) {
  const use = {
    openMicrophone,
    listMicrophones,
    microphoneSupported,
    createRecognizer,
    speechSupported,
    speechStaysLocal,
    now: () => performance.now(),
    storage: typeof localStorage === 'undefined' ? null : localStorage,
    pickFolder: typeof window !== 'undefined' && typeof window.showDirectoryPicker === 'function'
      ? (options) => window.showDirectoryPicker(options)
      : null,
    audio: (url) => new Audio(url),
    ...deps,
  }
  const languages = config.languages?.length ? config.languages : Object.keys(SPEECH_LANGUAGES)
  const kept = remembered(use.storage)

  // Everything heavy stays out of Alpine's sight: it would wrap every sample in a proxy.
  const booth = {
    script: null,
    runs: [],          // the recordings, oldest first: { visits, samples, sampleRate, env, pauses, duration, … }
    plans: [],         // per line, from planLine()
    mic: null,
    recording: null,
    matcher: null,
    recognizer: null,
    pace: null,
    t0: 0,             // performance.now() when the recording started
    end: 0,            // the position at which this reading is done
    listening: false,
    stopping: false,
    stopMeter: null,
    clockTimer: null,
    endTimer: null,
    keepTimer: null,
    words: [],         // the drawn word spans
    painted: 0,        // the position the words are painted for
    row: null,         // the height the page is scrolled to
    room: Infinity,    // the quietest the microphone has been: the room
    smooth: null,
    loudest: -Infinity,
    clippedAt: null,
    voiced: 0,         // seconds of voice since the reader came to this sentence
    sentence: -1,      // the sentence the reader was last seen in
    from: 0,           // the sentence this reading began at
    events: [],        // all the matcher was told in this reading: what was heard, which keys, when
    player: null,
    urls: new Map(),   // line index → a sound the browser can play
    guessed: null,     // the language the script was last seen to be in
  }

  const seconds = () => (use.now() - booth.t0) / 1000
  // The whole recordings and the log carry the moment the first recording was made: saving again
  // replaces this session's own files, and never those of another day's reading in the same folder.
  const session = () => stamp(booth.runs[0].at)
  const wholeName = (r) => `${session()}-${two(r + 1)}.wav`
  const logName = () => `booth-${session()}.json`
  const chunkAt = (pos) => (pos >= booth.script.words.length ? booth.script.chunks.length : booth.script.words[pos].chunk)

  return {
    // What the reader set. Remembered in this browser.
    text: typeof kept.text === 'string' ? kept.text : '',
    lang: languages.includes(kept.lang) ? kept.lang : (languages.includes(config.language) ? config.language : languages[0]),
    follow: kept.follow === 'keys' || !use.speechSupported() ? 'keys' : 'voice',
    micId: typeof kept.micId === 'string' ? kept.micId : '',
    pace: clamp(Number(kept.pace) || PACE.target, 110, 200),
    size: clamp(Number(kept.size) || 40, 24, 72),

    view: 'script',          // 'script' | 'reading' | 'takes'
    busy: false,             // opening the microphone, or cutting what was recorded
    error: null,             // 'denied' | 'no-microphone' | 'lost' | 'save'
    mics: [],
    canRecord: use.microphoneSupported(),
    canFollowVoice: use.speechSupported(),
    local: null,             // does the voice stay on this computer? true, false, or null: the browser does not say
    outline: { lines: 0, time: '0:00' },

    // While reading.
    level: 0,                // 0..1 along the level bar
    loud: false,
    quiet: false,
    elapsed: '0:00',
    wordsPerMinute: null,
    heard: '',
    voiceLost: false,        // the recogniser gave up: the keys take over

    // After reading.
    lines: [],               // { index, text, state: 'ready' | 'part' | 'none', time, soft }
    playing: null,           // the line being played
    saving: false,
    savedCount: null,
    dirty: false,            // takes that are not on disk yet
    confirming: false,       // "discard the takes?"

    init () {
      this.sketch()
      booth.guessed = guessLanguage(this.text, languages)   // what this browser remembered stands
      this.$watch('text', () => { this.sketch(); this.tune(); this.keep() })
      this.$watch('pace', () => { this.sketch(); this.keep() })
      for (const key of ['lang', 'follow', 'micId', 'size']) this.$watch(key, () => this.keep())
      this.$watch('lang', () => this.askLocal())
      this.askLocal()
      use.listMicrophones().then((list) => { this.mics = list }).catch(() => {})

      // The sliders are drawn by the server at their defaults: put them where this browser left them.
      this.$nextTick(() => {
        for (const row of this.$el?.querySelectorAll?.('[data-booth-slider]') ?? []) {
          const input = row.querySelector('input[type="range"]')
          if (!input) continue
          input.value = String(this[row.dataset.boothSlider])
          input.dispatchEvent(new Event('input', { bubbles: true }))
        }
      })

      this.leaving = (event) => {
        if (!this.dirty) return
        event.preventDefault()
        event.returnValue = ''
      }
      window.addEventListener('beforeunload', this.leaving)
      registerTuner(() => { if (booth.runs.length) this.cut() })
    },

    destroy () {
      window.removeEventListener('beforeunload', this.leaving)
      this.letGo()
      this.hush()
    },

    /** How long the script is: lines, and minutes at the pace set. */
    sketch () {
      const script = buildScript(this.text)
      this.outline = { lines: script.lines.length, time: clock(script.words.length / this.pace * 60) }
    },

    /**
     * The recogniser listens in one language, so the booth follows the script's: paste a Dutch
     * script and Language goes to Dutch. A language picked by hand stays until the script itself
     * changes language.
     */
    tune () {
      const guessed = guessLanguage(this.text, languages)
      if (!guessed || guessed === booth.guessed) return
      booth.guessed = guessed
      this.lang = guessed
    },

    keep () {
      clearTimeout(booth.keepTimer)
      booth.keepTimer = setTimeout(() => {
        const { text, lang, follow, micId, pace, size } = this
        try { use.storage?.setItem(BOOTH.store, JSON.stringify({ text, lang, follow, micId, pace, size })) } catch (_) { /* full, or private mode */ }
      }, 400)
    },

    async askLocal () {
      const lang = this.lang
      const local = await use.speechStaysLocal(SPEECH_LANGUAGES[lang] ?? lang)
      if (lang === this.lang) this.local = local
    },

    // ── Reading ──────────────────────────────────────────────────────────────────────────────

    /**
     * Open the microphone and start reading.
     * @param {{ from?: number|null, until?: number|null }} range  lines: where to start, and the
     *        line after which the recording stops by itself (null: the end of the script)
     */
    async start ({ from = null, until = null } = {}) {
      if (this.busy || this.saving || this.view === 'reading') return   // a save writes the takes as they are
      const script = booth.runs.length ? booth.script : buildScript(this.text)
      if (!script?.words.length) return
      this.busy = true
      this.error = null
      this.confirming = false
      this.hush()
      // The browser has one speech recogniser: whatever else on the page listens (the playtest
      // recorder) stands down until letGo() says the booth is done.
      window.dispatchEvent(new Event('recording-booth:open'))

      let mic
      try {
        mic = await this.openMic()
      } catch (error) {
        this.letGo()
        this.busy = false
        this.error = error?.name === 'NotAllowedError' || error?.name === 'SecurityError' ? 'denied' : 'no-microphone'
        return
      }
      use.listMicrophones().then((list) => { this.mics = list }).catch(() => {})

      const first = script.lines[clamp(from ?? 0, 0, script.lines.length - 1)]
      const last = until === null ? null : script.lines[clamp(until, 0, script.lines.length - 1)]
      booth.script = script
      booth.mic = mic
      booth.end = last ? last.firstWord + last.wordCount : script.words.length
      booth.matcher = createMatcher(script, { start: first.firstSentence })
      booth.pace = createPace({ ...PACE, target: this.pace })
      booth.room = Infinity
      booth.smooth = null
      booth.loudest = -Infinity
      booth.clippedAt = null
      booth.voiced = 0
      booth.sentence = first.firstSentence
      booth.from = first.firstSentence
      booth.events = []
      booth.stopping = false
      Object.assign(this, { level: 0, loud: false, quiet: false, elapsed: '0:00', wordsPerMinute: null, heard: '', voiceLost: false })

      booth.recognizer = null
      if (this.follow === 'voice') {
        try {
          booth.recognizer = await use.createRecognizer({
            lang: SPEECH_LANGUAGES[this.lang] ?? this.lang,
            names: rareNames(script),
            onHear: (said) => this.hear(said),
            onError: () => { this.voiceLost = true },
          })
          this.local = booth.recognizer.local
        } catch (_) {
          this.voiceLost = true
        }
      }

      booth.words = draw(this.$refs.page, script)
      booth.painted = 0
      booth.row = null
      this.paint(first.firstWord, true)

      try {
        booth.recording = await mic.record()
      } catch (_) {
        this.letGo()
        this.busy = false
        this.error = 'no-microphone'
        return
      }
      booth.t0 = booth.recording.startedAt
      booth.listening = true
      booth.recognizer?.start()
      booth.stopMeter = mic.meter((level) => this.hearLevel(level))
      mic.onLost?.(() => { this.error = 'lost'; this.stop() })
      booth.clockTimer = setInterval(() => this.tick(), BOOTH.tick)

      this.view = 'reading'
      this.busy = false
      this.$nextTick(() => {
        document.activeElement?.blur?.()   // or Space would press whatever button opened the booth
        this.scrollTo(first.firstWord, false)
      })
    },

    /** The microphone that was chosen; if that one is gone, the system's own. */
    async openMic () {
      try {
        return await use.openMicrophone(this.micId || null)
      } catch (error) {
        if (!this.micId || (error?.name !== 'OverconstrainedError' && error?.name !== 'NotFoundError')) throw error
        this.micId = ''
        return use.openMicrophone(null)
      }
    },

    /** What the recogniser thinks it heard. */
    hear ({ final = '', interim = '' }) {
      if (!booth.listening) return
      const t = seconds()
      booth.events.push({ t, final, interim })
      const shot = booth.matcher.hear({ final, interim, t })
      booth.pace.at(t, shot.pos)
      this.arrive(shot)
    },

    /** The reader stands somewhere new: paint it, follow it, and see whether that was the end. */
    arrive (shot) {
      if (shot.sentence !== booth.sentence) {
        booth.sentence = shot.sentence
        booth.voiced = 0
      }
      this.heard = shot.heard
      this.paint(shot.pos)
      this.scrollTo(shot.pos)
      if (shot.pos >= booth.end) {
        booth.endTimer ??= setTimeout(() => this.stop(), BOOTH.endAfter * 1000)
      } else if (booth.endTimer) {
        clearTimeout(booth.endTimer)
        booth.endTimer = null
      }
    },

    /**
     * Words before `pos` are read, the rest are still to come. What lies past the end of this
     * reading (one line read again stops after that line) is dimmed like what was read: only the
     * words to say now are lit.
     * @param {boolean} [whole]  every word, not only those between the last position and this one
     */
    paint (pos, whole = false) {
      const read = this.$refs.page.dataset.readClass
      const script = booth.script
      const from = whole ? 0 : Math.min(chunkAt(booth.painted), chunkAt(pos))
      const to = whole ? script.chunks.length - 1 : Math.min(script.chunks.length - 1, Math.max(chunkAt(booth.painted), chunkAt(pos)))
      for (let c = from; c <= to; c++) {
        const chunk = script.chunks[c]
        booth.words[c]?.classList.toggle(read, chunk.firstWord + chunk.wordCount <= pos || chunk.firstWord >= booth.end)
      }
      booth.painted = pos
    },

    /** Keep the word at `pos` on the reading line. Only when it moved to another row: no jitter. */
    scrollTo (pos, smooth = true) {
      const scroller = this.$refs.scroller
      const word = booth.words[Math.min(chunkAt(pos), booth.words.length - 1)]
      if (!scroller || !word) return
      const top = Math.round(word.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop)
      if (top === booth.row) return
      booth.row = top
      const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
      scroller.scrollTo?.({ top: top - scroller.clientHeight * BOOTH.readingLine, behavior: smooth && !calm ? 'smooth' : 'auto' })
    },

    /** Space: "that was the sentence". The only way on when reading by key; a way past a sentence the recogniser will not take. */
    mark () {
      if (!booth.listening) return
      const t = seconds()
      const before = booth.matcher.now()
      booth.events.push({ t, mark: true })
      const shot = booth.matcher.mark(t)
      if (this.follow === 'keys' || this.voiceLost) {
        const sentence = booth.script.sentences[before.sentence]
        if (sentence && booth.voiced >= 0.5) booth.pace.span(t, sentence.wordCount, booth.voiced)
      } else {
        booth.pace.rest(t)
      }
      booth.voiced = 0
      this.arrive(shot)
    },

    /**
     * Again: back to the start of the sentence being read, or of the one before when this one has
     * not begun. Begun is a word of it heard, or simply a voice: reading by key nobody hears the
     * words, and a recogniser is always a moment behind.
     */
    back () {
      if (!booth.listening) return
      const now = booth.matcher.now()
      const sentence = booth.script.sentences[now.sentence]
      const begun = sentence && (now.pos > sentence.firstWord || booth.voiced >= BOOTH.begun)
      this.seek(begun ? now.sentence : now.sentence - 1)
    },

    /** Leave this sentence out and go to the next. */
    forward () {
      if (!booth.listening) return
      this.seek(booth.matcher.now().sentence + 1)
    },

    seek (sentence) {
      if (!booth.listening) return
      const t = seconds()
      const to = clamp(sentence, 0, booth.script.sentences.length)
      booth.events.push({ t, seek: to })
      const shot = booth.matcher.seek(to, t)
      booth.pace.rest(t)
      booth.voiced = 0
      this.arrive(shot)
    },

    /** A click on a sentence moves the reader there. */
    pick (event) {
      const sentence = event.target?.closest?.('[data-sentence]')
      if (sentence) this.seek(Number(sentence.dataset.sentence))
    },

    keydown (event) {
      if (this.view !== 'reading' || event.metaKey || event.ctrlKey || event.altKey || isTypingTarget(event.target)) return
      const key = event.key
      if (key === 'Escape') this.stop()
      else if (key === ' ' || event.code === 'Space') {
        // A button that still has the focus would be pressed when Space comes up again: Firefox
        // does that even when the key going down was taken.
        if (document.activeElement?.tagName === 'BUTTON') document.activeElement.blur()
        if (!event.repeat) this.mark()
      }
      else if (key === 'r' || key === 'R' || key === 'ArrowUp' || key === 'ArrowLeft') this.back()
      else if (key === 'ArrowDown' || key === 'ArrowRight') this.forward()
      else return
      event.preventDefault()
    },

    /** Twenty times a second from the microphone. */
    hearLevel ({ db, peakDb, clipped }) {
      const t = seconds()
      const at = clamp((peakDb - BOOTH.levelFloor) / -BOOTH.levelFloor, 0, 1)
      this.level = Math.max(at, this.level - BOOTH.levelFall * LEVEL.everyMs / 1000)
      if (clipped) booth.clippedAt = t
      booth.loudest = Math.max(booth.loudest, peakDb)
      this.loud = booth.clippedAt !== null && t - booth.clippedAt < BOOTH.clipHold
      this.quiet = !this.loud && t > BOOTH.quietAfter && booth.loudest < LEVEL.quietDb

      // The quietest stretch so far is the room; well above it, the reader is speaking.
      booth.smooth = booth.smooth === null ? db : booth.smooth * 0.8 + db * 0.2
      if (t > 0.3) booth.room = Math.min(booth.room, booth.smooth)
      if (db > booth.room + BOOTH.voiceAbove) booth.voiced += LEVEL.everyMs / 1000
    },

    tick () {
      const t = seconds()
      this.elapsed = clock(Math.floor(t))
      this.wordsPerMinute = booth.pace.wordsPerMinute(t)
      if (t >= BOOTH.longest) this.stop()
    },

    /** Where the pace marker sits on its gauge, 0..1. */
    get paceAt () { return paceMark(this.wordsPerMinute, { ...PACE, target: this.pace }) },

    /** -1 slow, 0 on pace, 1 fast, null: nothing to say yet. */
    get paceIs () { return paceVerdict(this.wordsPerMinute, { ...PACE, target: this.pace }) },

    /** Stop the recording and cut it. Esc, the Stop button, or by itself after the last word. */
    async stop () {
      if (!booth.recording || booth.stopping) return
      booth.stopping = true
      this.busy = true
      clearTimeout(booth.endTimer)
      booth.endTimer = null
      clearInterval(booth.clockTimer)
      booth.stopMeter?.()

      let taken = null
      try {
        // The recogniser gets a moment to hand over what it was still working on.
        [taken] = await Promise.all([booth.recording.stop(), booth.recognizer?.stop()])
      } catch (_) {
        this.error ??= 'lost'
      }
      booth.listening = false
      const shot = booth.matcher.stop()
      const voice = booth.recognizer ? (booth.recognizer.local === true ? 'device' : 'service') : 'none'
      this.letGo()

      if (taken && shot.visits.some(visit => visit.done)) {
        // The matcher's clock began at "started"; the sound began a moment after it.
        const late = (taken.began - taken.startedAt) / 1000
        const env = envelope(taken.samples, taken.sampleRate)
        const found = findPauses(env)
        booth.runs.push({
          visits: shot.visits.map(visit => ({
            ...visit,
            tFirst: visit.tFirst - late,
            tLast: visit.tLast - late,
            tDone: visit.tDone === null ? null : visit.tDone - late,
          })),
          samples: taken.samples,
          sampleRate: taken.sampleRate,
          env,
          pauses: found.pauses,
          duration: found.duration,
          roomDb: found.roomDb,
          voiceDb: found.voiceDb,
          follow: this.follow,
          voice,
          from: booth.from,
          late,
          events: booth.events,
          at: new Date().toISOString(),
        })
        this.dirty = true
        this.savedCount = null
      }
      if (booth.runs.length) this.cut()
      this.view = booth.runs.length ? 'takes' : 'script'
      this.busy = false
    },

    /** Release the microphone and the recogniser: closing the booth undoes all that opening it did. */
    letGo () {
      clearTimeout(booth.endTimer)
      clearInterval(booth.clockTimer)
      booth.endTimer = null
      booth.stopMeter?.()
      booth.stopMeter = null
      booth.listening = false
      booth.recognizer?.stop()
      booth.recognizer = null
      booth.mic?.close()
      booth.mic = null
      booth.recording = null
      window.dispatchEvent(new Event('recording-booth:close'))
    },

    // ── Takes ────────────────────────────────────────────────────────────────────────────────

    /** From the recordings to one piece of sound per line. */
    cut () {
      this.hush()
      for (const url of booth.urls.values()) URL.revokeObjectURL(url)
      booth.urls.clear()
      const takes = pickTakes(booth.runs, booth.script)
      booth.plans = booth.script.lines.map(line => planLine(line, takes, booth.runs))
      this.lines = booth.script.lines.map((line, n) => {
        const plan = booth.plans[n]
        const read = line.sentenceCount - plan.missing.length
        return {
          index: line.index,
          text: line.text,
          state: plan.parts.length ? 'ready' : read > 0 ? 'part' : 'none',
          time: clock(plan.seconds),
          seconds: plan.seconds,
          soft: plan.parts.some(part => part.soft),
        }
      })
    },

    get readyCount () { return this.lines.filter(line => line.state === 'ready').length },

    get totalTime () { return clock(this.lines.reduce((sum, line) => sum + line.seconds, 0)) },

    /** The first line that still has something to read, or null. */
    get nextUnread () { return this.lines.find(line => line.state !== 'ready')?.index ?? null },

    wav (index) {
      const { samples, sampleRate } = renderLine(booth.plans[index], booth.runs)
      return new Blob([encodeWav(samples, sampleRate)], { type: 'audio/wav' })
    },

    /** Play a line's take, or stop it when it is the one playing. */
    play (index) {
      if (this.playing === index) return this.hush()
      this.hush()
      if (this.lines[index]?.state !== 'ready') return
      if (!booth.urls.has(index)) booth.urls.set(index, URL.createObjectURL(this.wav(index)))
      const audio = use.audio(booth.urls.get(index))
      booth.player = audio
      this.playing = index
      audio.addEventListener('ended', () => { if (booth.player === audio) this.hush() })
      audio.play()?.catch?.(() => { if (booth.player === audio) this.hush() })
    },

    hush () {
      booth.player?.pause()
      booth.player = null
      this.playing = null
    },

    /** Read one line again: the recording stops by itself after it. */
    again (index) { return this.start({ from: index, until: index }) },

    /** Read on from the first line that is not done. */
    readOn () { return this.start({ from: this.nextUnread ?? 0 }) },

    /** A new script: the takes go. Asked once when they are not on disk yet; never while they are being written. */
    fresh () {
      if (this.saving) return
      if (this.dirty && !this.confirming) { this.confirming = true; return }
      this.hush()
      for (const url of booth.urls.values()) URL.revokeObjectURL(url)
      booth.urls.clear()
      booth.runs = []
      booth.plans = []
      booth.script = null
      Object.assign(this, { lines: [], dirty: false, confirming: false, savedCount: null, error: null, view: 'script' })
    },

    /** What was recorded and how it was cut, for whoever has to find out why a cut went wrong. */
    log (names) {
      const round = (value) => (value === null || value === undefined ? value : Math.round(value * 1000) / 1000)
      return {
        version: 1,
        savedAt: new Date().toISOString(),
        language: this.lang,
        pace: this.pace,
        script: booth.script.lines.map(line => line.text).join('\n'),
        lines: this.lines.map((line, n) => ({
          line: line.index + 1,
          file: line.state === 'ready' ? names[n] : null,
          state: line.state,
          seconds: round(line.seconds),
          text: line.text,
          parts: booth.plans[n].parts.map(part => ({ recording: part.run + 1, from: round(part.from), to: round(part.to), soft: part.soft })),
          missing: booth.plans[n].missing,
        })),
        recordings: booth.runs.map((run, r) => ({
          file: `recordings/${wholeName(r)}`,
          at: run.at,
          follow: run.follow,
          voice: run.voice,
          sampleRate: run.sampleRate,
          seconds: round(run.duration),
          roomDb: round(run.roomDb),
          voiceDb: round(run.voiceDb),
          delay: run.lag ? { onset: round(run.lag.onset), end: round(run.lag.end) } : null,
          visits: run.visits.map(visit => ({ ...visit, tFirst: round(visit.tFirst), tLast: round(visit.tLast), tDone: round(visit.tDone) })),
          pauses: run.pauses.map(pause => [round(pause.start), round(pause.end)]),
          // All the matcher was told, for replay() in matcher.js: these times run `late` seconds
          // ahead of the visits above, which are on the clock of the sound.
          from: run.from,
          late: round(run.late),
          events: run.events.map(({ t, ...event }) => ({ t: round(t), ...event })),
        })),
        tuning: { match: { ...MATCH }, cut: { ...CUT }, pauses: { ...PAUSE } },
      }
    },

    /**
     * Save every finished line as a WAV file, with the whole recordings and a log beside them. In a
     * folder the reader picks where the browser can do that; as downloads where it cannot (the lines
     * and the log: a browser asked for a dozen downloads at once starts refusing them).
     */
    async save () {
      if (this.saving || !this.readyCount) return
      const width = Math.max(2, String(this.lines.length).length)
      const names = booth.script.lines.map(line => fileName(line, width))
      const ready = this.lines.filter(line => line.state === 'ready')
      const log = new Blob([JSON.stringify(this.log(names), null, 2)], { type: 'application/json' })
      this.error = null

      if (!use.pickFolder) {
        const hand = (name, blob) => {
          const link = document.createElement('a')
          link.href = URL.createObjectURL(blob)
          link.download = name
          document.body.appendChild(link)
          link.click()
          link.remove()
          setTimeout(() => URL.revokeObjectURL(link.href), 60000)
        }
        ready.forEach(line => hand(names[line.index], this.wav(line.index)))
        hand(logName(), log)
        this.savedCount = ready.length
        this.dirty = false
        return
      }

      let folder
      try {
        folder = await use.pickFolder({ id: 'narration-booth', mode: 'readwrite' })
      } catch (_) {
        return   // the reader closed the picker
      }
      this.saving = true
      try {
        const write = async (into, name, blob) => {
          const file = await (await into.getFileHandle(name, { create: true })).createWritable()
          await file.write(blob)
          await file.close()
        }
        for (const line of ready) await write(folder, names[line.index], this.wav(line.index))
        const whole = await folder.getDirectoryHandle('recordings', { create: true })
        for (const [r, run] of booth.runs.entries()) {
          await write(whole, wholeName(r), new Blob([encodeWav(run.samples, run.sampleRate)], { type: 'audio/wav' }))
        }
        await write(folder, logName(), log)
        this.savedCount = ready.length
        this.dirty = false
      } catch (_) {
        this.error = 'save'
      } finally {
        this.saving = false
      }
    },
  }
}
