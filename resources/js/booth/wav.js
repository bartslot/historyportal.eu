/**
 * WAV in and out: 16-bit mono, which is what a narration master needs and what every tool opens.
 * The recorder hands over a WAV; the booth reads its samples to cut it, and writes one per line.
 */

const text = (view, at, length) => {
  let out = ''
  for (let i = 0; i < length; i++) out += String.fromCharCode(view.getUint8(at + i))
  return out
}

/** @returns {ArrayBuffer} a complete .wav file */
export function encodeWav (samples, sampleRate) {
  const buffer = new ArrayBuffer(44 + samples.length * 2)
  const view = new DataView(buffer)
  const put = (at, word) => { for (let i = 0; i < word.length; i++) view.setUint8(at + i, word.charCodeAt(i)) }
  put(0, 'RIFF')
  view.setUint32(4, 36 + samples.length * 2, true)
  put(8, 'WAVE')
  put(12, 'fmt ')
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)                // PCM
  view.setUint16(22, 1, true)                // mono
  view.setUint32(24, sampleRate, true)
  view.setUint32(28, sampleRate * 2, true)   // bytes per second
  view.setUint16(32, 2, true)                // bytes per frame
  view.setUint16(34, 16, true)
  put(36, 'data')
  view.setUint32(40, samples.length * 2, true)
  new Int16Array(buffer, 44).set(samples)
  return buffer
}

/**
 * Read a WAV into 16-bit mono samples. Takes 16, 24 and 32-bit integers and 32-bit floats, any
 * number of channels (averaged), and a data chunk whose length was never filled in: a recorder
 * that streams does not know the length when it writes the header.
 *
 * @param {ArrayBuffer} buffer
 * @returns {{ sampleRate: number, channels: number, samples: Int16Array }}
 */
export function decodeWav (buffer) {
  const view = new DataView(buffer)
  if (buffer.byteLength < 12 || text(view, 0, 4) !== 'RIFF' || text(view, 8, 4) !== 'WAVE') throw new Error('not-a-wav')

  let format = null
  let data = null
  for (let at = 12; at + 8 <= buffer.byteLength;) {
    const id = text(view, at, 4)
    let size = view.getUint32(at + 4, true)
    const body = at + 8
    if (id === 'fmt ') {
      let kind = view.getUint16(body, true)
      // "Extensible": the real kind is the first two bytes of the sub-format.
      if (kind === 0xFFFE && size >= 26) kind = view.getUint16(body + 24, true)
      format = { kind, channels: view.getUint16(body + 2, true), sampleRate: view.getUint32(body + 4, true), bits: view.getUint16(body + 14, true) }
    } else if (id === 'data') {
      if (size === 0 || size === 0xFFFFFFFF || body + size > buffer.byteLength) size = buffer.byteLength - body
      data = { at: body, size }
      break
    }
    at = body + size + (size % 2)
  }
  if (!format || !data) throw new Error('not-a-wav')
  const { kind, channels, sampleRate, bits } = format
  const width = bits / 8
  if (!channels || !(kind === 1 && (bits === 16 || bits === 24 || bits === 32)) && !(kind === 3 && bits === 32)) throw new Error('wav-format')

  const frames = Math.floor(data.size / (width * channels))
  const samples = new Int16Array(frames)
  for (let f = 0, at = data.at; f < frames; f++) {
    let sum = 0
    for (let c = 0; c < channels; c++, at += width) {
      if (kind === 3) sum += view.getFloat32(at, true)
      else if (bits === 16) sum += view.getInt16(at, true) / 32768
      else if (bits === 24) sum += ((view.getInt8(at + 2) << 16) | (view.getUint8(at + 1) << 8) | view.getUint8(at)) / 8388608
      else sum += view.getInt32(at, true) / 2147483648
    }
    samples[f] = Math.max(-32768, Math.min(32767, Math.round(sum / channels * 32768)))
  }
  return { sampleRate, channels, samples }
}
