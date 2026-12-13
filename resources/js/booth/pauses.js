/**
 * Where the voice stops. A recording is cut only in its pauses, so before anything is cut the
 * pauses have to be found, and they are found from loudness alone: a narrator close to a
 * microphone in a quiet room is 30 dB above the room, and nothing cleverer is needed for that.
 * (A noisy classroom would need a voice detector; a recording booth is not one.)
 *
 * Pure: samples in, seconds out.
 */
import { toDb } from '../scene/meter-inputs/sound.js'

export const PAUSE = {
  frameMs: 10,
  minPause: 0.2,     // quieter for less than this is a consonant or a breath between words
  minVoice: 0.05,    // louder for less than this is a click, a chair, a key
  share: 0.3,        // the line between room and voice sits this far up from the room...
  least: 6,          // ...but at least this many dB above it
  most: 14,          // ...and at most this many
}

/** Loudness per frame in dB (0 = full scale). Takes 16-bit samples or floats. */
export function envelope (samples, sampleRate, frameMs = PAUSE.frameMs) {
  const size = Math.max(1, Math.round(sampleRate * frameMs / 1000))
  const scale = samples instanceof Int16Array ? 1 / 32768 : 1
  const frames = Math.floor(samples.length / size)
  const out = new Float32Array(frames)
  for (let f = 0; f < frames; f++) {
    let sum = 0
    for (let i = f * size, end = i + size; i < end; i++) sum += samples[i] * samples[i]
    out[f] = toDb(Math.sqrt(sum / size) * scale)
  }
  return out
}

/**
 * @param {Float32Array} env  from envelope()
 * @param {{ roomDb?: number }} known  the room's loudness when the booth measured it before the read
 * @returns {{ pauses: Array<{start: number, end: number, edge?: 'start'|'end'}>, roomDb: number, voiceDb: number, lineDb: number, duration: number }}
 */
export function findPauses (env, { roomDb = null } = {}, tune = PAUSE) {
  const frame = tune.frameMs / 1000
  const duration = env.length * frame
  if (!env.length) return { pauses: [], roomDb: -120, voiceDb: -120, lineDb: -120, duration: 0 }

  const sorted = Float32Array.from(env).sort()
  const quiet = sorted[Math.floor((sorted.length - 1) * 0.1)]
  const voiceDb = sorted[Math.floor((sorted.length - 1) * 0.95)]
  const room = roomDb === null ? quiet : Math.min(roomDb, voiceDb)
  const lineDb = room + Math.max(tune.least, Math.min(tune.most, (voiceDb - room) * tune.share))

  // Runs of voice and of quiet.
  const runs = []
  for (let f = 0; f < env.length; f++) {
    const voice = env[f] >= lineDb
    const last = runs[runs.length - 1]
    if (last && last.voice === voice) last.to = f + 1
    else runs.push({ voice, from: f, to: f + 1 })
  }
  // A click is not a voice: fold it into the quiet around it. A gap between two syllables is not a
  // pause: fold it into the voice. Clicks first, or a click in a pause would split it in two.
  const fold = (isNoise) => {
    for (let r = 0; r < runs.length; r++) {
      if (!isNoise(runs[r], r)) continue
      runs[r].voice = !runs[r].voice
      if (r + 1 < runs.length && runs[r + 1].voice === runs[r].voice) { runs[r].to = runs[r + 1].to; runs.splice(r + 1, 1) }
      if (r > 0 && runs[r - 1].voice === runs[r].voice) { runs[r - 1].to = runs[r].to; runs.splice(r, 1); r-- }
      r--
    }
  }
  fold((run) => run.voice && (run.to - run.from) * frame < tune.minVoice)
  fold((run, r) => !run.voice && r > 0 && r < runs.length - 1 && (run.to - run.from) * frame < tune.minPause)

  const pauses = []
  runs.forEach((run, r) => {
    if (run.voice) return
    const pause = { start: run.from * frame, end: run.to * frame }
    if (r === 0) pause.edge = 'start'
    if (r === runs.length - 1) pause.edge = pause.edge ? 'both' : 'end'
    pauses.push(pause)
  })
  return { pauses, roomDb: room, voiceDb, lineDb, duration }
}

/** The quietest moment between two times: where to cut when there is no pause to cut in. */
export function quietest (env, from, to, frameMs = PAUSE.frameMs, span = 3) {
  const frame = frameMs / 1000
  const first = Math.max(0, Math.floor(from / frame))
  const last = Math.min(env.length - span, Math.ceil(to / frame))
  let best = first
  let bestSum = Infinity
  for (let f = first; f <= last; f++) {
    let sum = 0
    for (let k = 0; k < span; k++) sum += env[f + k]
    if (sum < bestSum) { bestSum = sum; best = f }
  }
  return Math.min(env.length * frame, (best + span / 2) * frame)
}
