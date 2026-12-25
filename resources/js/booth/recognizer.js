/**
 * The browser's own speech recogniser (Web Speech), wrapped so the booth gets one thing from it:
 * "this is the phrase so far" and "this phrase is final", with the time.
 *
 * Where the browser can recognise on the device itself (Chrome's processLocally) the booth asks for
 * that, and the voice does not leave the laptop. Where it cannot, the browser sends the sound to
 * its maker's speech service: the booth says so on screen, and reading by key needs no recogniser
 * at all. Children are never in front of this page; the class meter (scene/meter-inputs/mic.js)
 * stays without any recognition for exactly that reason.
 *
 * The recogniser gives up on its own after a silence or a minute of speech. That is not an error:
 * it is started again, and what it had not finished is handed over as final.
 */

/** How long stop() waits for the recogniser's last words, in ms. */
const STOP_WAIT = 800

/** The recogniser's language for each language the site speaks. */
export const SPEECH_LANGUAGES = { en: 'en-US', nl: 'nl-NL', de: 'de-DE', fr: 'fr-FR', it: 'it-IT', es: 'es-ES' }

const Recognition = () => (typeof window === 'undefined' ? null : window.SpeechRecognition || window.webkitSpeechRecognition || null)

export const speechSupported = () => Recognition() !== null

/**
 * Can this browser recognise `lang` on the device itself?
 * @returns {Promise<boolean|null>} null: the browser does not say
 */
export async function speechStaysLocal (lang) {
  const Speech = Recognition()
  if (!Speech || typeof Speech.available !== 'function') return null
  try {
    return (await Speech.available({ langs: [lang], processLocally: true })) === 'available'
  } catch (_) {
    return null
  }
}

/**
 * @param {object} options
 * @param {string} options.lang                     a BCP 47 tag: 'nl-NL'
 * @param {string[]} [options.names]                names from the script, as hints where the browser takes them
 * @param {(said: {final: string, interim: string}) => void} options.onHear
 * @param {(code: string) => void} [options.onError]  'denied', 'no-microphone', 'network', 'language' or 'stalled': it will not come back by itself
 * @returns {Promise<{ local: boolean|null, start: () => void, stop: () => Promise<void> }>} stop()
 *          resolves once the recogniser has handed over its last words, or after STOP_WAIT at most
 */
export async function createRecognizer ({ lang, names = [], onHear, onError = () => {} }) {
  const Speech = Recognition()
  if (!Speech) throw new Error('no-speech-support')
  const local = await speechStaysLocal(lang)

  let recognition = null
  let wanted = false
  let delivered = 0      // results already handed over as final in this session
  let pending = ''       // the phrase the recogniser has not made final yet
  let hints = local === true && typeof window.SpeechRecognitionPhrase === 'function' ? names : []
  let restarts = []
  let timer = null
  let running = false
  let ended = null       // the stop() that is waiting for the recogniser to finish

  const fatal = (code) => {
    wanted = false
    clearTimeout(timer)
    onError(code)
  }

  const begin = () => {
    recognition = new Speech()
    recognition.lang = lang
    recognition.continuous = true
    recognition.interimResults = true
    recognition.maxAlternatives = 1
    if (local === true) recognition.processLocally = true
    if (hints.length) {
      try { recognition.phrases = hints.map(name => new window.SpeechRecognitionPhrase(name, 3)) } catch (_) { hints = [] }
    }
    delivered = 0
    pending = ''

    recognition.onresult = (event) => {
      let final = ''
      let interim = ''
      for (let i = Math.min(event.resultIndex, delivered); i < event.results.length; i++) {
        const result = event.results[i]
        if (result.isFinal) {
          if (i >= delivered) { final += ' ' + result[0].transcript; delivered = i + 1 }
        } else {
          interim += ' ' + result[0].transcript
        }
      }
      pending = interim.trim()
      onHear({ final: final.trim(), interim: pending })
    }

    recognition.onerror = (event) => {
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') fatal('denied')
      else if (event.error === 'audio-capture') fatal('no-microphone')
      else if (event.error === 'language-not-supported') fatal('language')
      else if (event.error === 'phrases-not-supported') hints = []
      else if (event.error === 'network') restarts.push(performance.now(), performance.now())   // counts double: it rarely heals
      // 'no-speech' and 'aborted' are the recogniser stopping, which onend handles.
    }

    recognition.onend = () => {
      running = false
      // What it was still working on is all there will be of that phrase.
      if (pending) onHear({ final: pending, interim: '' })
      pending = ''
      if (!wanted) {
        ended?.()
        ended = null
        return
      }
      const now = performance.now()
      restarts = restarts.filter(t => now - t < 10000)
      restarts.push(now)
      if (restarts.length > 8) return fatal(restarts.length > 12 ? 'network' : 'stalled')
      timer = setTimeout(() => { if (wanted) begin() }, 150)
    }

    try {
      recognition.start()
      running = true
    } catch (_) { /* already started: onend will bring it round */ }
  }

  return {
    local,
    start () {
      if (wanted) return
      wanted = true
      restarts = []
      begin()
    },
    stop () {
      wanted = false
      clearTimeout(timer)
      if (!recognition || !running) return Promise.resolve()
      return new Promise((resolve) => {
        ended = resolve
        setTimeout(resolve, STOP_WAIT)
        try { recognition.stop() } catch (_) { resolve() }
      })
    },
  }
}
