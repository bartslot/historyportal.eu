/**
 * The microphone for the recording booth: one stream, opened when the reader presses Start (never
 * on page load), feeding a level meter and a recorder, and released the moment the booth lets go.
 *
 * The sound is taken raw. The browser's echo canceller, noise suppressor and automatic gain are
 * made for calls: on a narration they pump the room up between sentences and shave the consonants.
 * Cleaning and levelling is the server's job (AudioEncoder), done once, on the whole take.
 *
 * Recording is extendable-media-recorder with its WAV encoder: the browser's own MediaRecorder
 * only writes compressed sound (Opus, or AAC in Safari), and a master that is cut and joined
 * should not have been through a codec first.
 *
 * Nothing here is sent anywhere. The samples stay in the page until the reader saves them.
 */
import { toDb } from '../scene/meter-inputs/sound.js'
import { decodeWav } from './wav.js'

export const LEVEL = {
  everyMs: 50,
  clipDb: -0.5,     // a peak this close to full scale has clipped
  quietDb: -30,     // a voice that never peaks above this is too far from the microphone
}

// The recorder and its WAV encoder start a worker of their own, so they are fetched when the
// microphone is first opened and not with the page. The encoder may be registered once per page,
// however often the booth opens.
let wavRecorder = null
const loadRecorder = () => (wavRecorder ??= Promise.all([
  import('extendable-media-recorder'),
  import('extendable-media-recorder-wav-encoder'),
]).then(async ([recorder, encoder]) => {
  await recorder.register(await encoder.connect())
  return recorder.MediaRecorder
}).catch((error) => {
  wavRecorder = null   // offline for a moment: the next Start tries again
  throw error
}))

export const microphoneSupported = () => !!(navigator.mediaDevices?.getUserMedia && (window.AudioContext || window.webkitAudioContext))

/** The microphones the browser will name. Before the first permission it names none. */
export async function listMicrophones () {
  if (!navigator.mediaDevices?.enumerateDevices) return []
  const devices = await navigator.mediaDevices.enumerateDevices()
  return devices
    // "default" and "communications" are the system's own choice under another name: the booth's
    // first option already is that.
    .filter(device => device.kind === 'audioinput' && device.label && device.deviceId !== 'default' && device.deviceId !== 'communications')
    .map(device => ({ id: device.deviceId, label: device.label }))
}

/**
 * @param {string|null} deviceId  a microphone from listMicrophones(), or null for the system's own
 * @returns {Promise<object>} rejects with the browser's own error: NotAllowedError when the reader
 *          said no, NotFoundError when there is no microphone
 */
export async function openMicrophone (deviceId = null) {
  if (!microphoneSupported()) throw new Error('no-microphone-support')
  loadRecorder().catch(() => {})   // on its way while the browser asks for permission; record() waits for it
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: {
      ...(deviceId ? { deviceId: { exact: deviceId } } : {}),
      echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1,
    },
  })
  const track = stream.getAudioTracks()[0]
  const AC = window.AudioContext || window.webkitAudioContext
  let context = null
  let closed = false

  return {
    label: track?.label ?? '',
    id: track?.getSettings?.().deviceId ?? deviceId,
    track,

    /**
     * The level, twenty times a second: { db, peakDb, clipped }. db is the loudness of the last
     * moment, peakDb its highest sample, both against full scale (0). Returns the function that
     * stops it.
     */
    meter (onLevel) {
      context ??= new AC()
      const source = context.createMediaStreamSource(stream)
      const analyser = context.createAnalyser()
      analyser.fftSize = 2048
      source.connect(analyser)   // and nowhere else: the reader does not hear themselves
      context.resume().catch(() => {})
      const wave = new Float32Array(analyser.fftSize)
      const timer = setInterval(() => {
        analyser.getFloatTimeDomainData(wave)
        let sum = 0
        let peak = 0
        for (let i = 0; i < wave.length; i++) {
          sum += wave[i] * wave[i]
          const size = Math.abs(wave[i])
          if (size > peak) peak = size
        }
        const peakDb = toDb(peak)
        onLevel({ db: toDb(Math.sqrt(sum / wave.length)), peakDb, clipped: peakDb >= LEVEL.clipDb })
      }, LEVEL.everyMs)
      return () => {
        clearInterval(timer)
        try { source.disconnect() } catch (_) { /* gone */ }
      }
    },

    /**
     * Start recording. Resolves once the recorder runs, with `startedAt` (performance.now()) and
     * stop(), which resolves with the whole recording as 16-bit mono samples and `began`: when its
     * first sample was taken, on the same clock.
     *
     * The recorder says "started" before its first sample and "stopped" after its last, so `began`
     * is reckoned from both ends: not before the start, and no later than the stop less the
     * length. In Chrome the two agree within a few milliseconds; Safari starts late by design.
     */
    async record () {
      const Recorder = await loadRecorder()
      const recorder = new Recorder(stream, { mimeType: 'audio/wav' })
      const chunks = []
      recorder.addEventListener('dataavailable', (event) => { if (event.data?.size) chunks.push(event.data) })
      const running = new Promise((resolve, reject) => {
        recorder.addEventListener('start', resolve, { once: true })
        recorder.addEventListener('error', (event) => reject(event.error ?? new Error('recorder')), { once: true })
      })
      recorder.start(1000)
      await running
      const startedAt = performance.now()

      return {
        startedAt,
        async stop () {
          const stoppedAt = performance.now()
          if (recorder.state !== 'inactive') {
            const done = new Promise((resolve) => recorder.addEventListener('stop', resolve, { once: true }))
            recorder.stop()
            await done
          }
          const ended = performance.now()
          const { samples, sampleRate } = decodeWav(await new Blob(chunks, { type: 'audio/wav' }).arrayBuffer())
          const length = samples.length / sampleRate * 1000
          const earliest = Math.max(startedAt, stoppedAt - length)
          const began = (earliest + Math.max(earliest, ended - length)) / 2
          return { samples, sampleRate, startedAt, stoppedAt, began }
        },
      }
    },

    /** The microphone went away (unplugged, or the system took it). */
    onLost (lost) { track?.addEventListener('ended', lost, { once: true }) },

    /** Let the microphone go: the browser's "in use" light goes out. */
    close () {
      if (closed) return
      closed = true
      stream.getTracks().forEach(each => each.stop())
      context?.close().catch(() => {})
    },
  }
}
