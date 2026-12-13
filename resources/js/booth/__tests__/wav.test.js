import { describe, it, expect } from 'vitest'
import { decodeWav, encodeWav } from '../wav.js'

const header = (kind, channels, rate, bits, dataBytes, declared = dataBytes) => {
  const buffer = new ArrayBuffer(44 + dataBytes)
  const view = new DataView(buffer)
  const put = (at, word) => [...word].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)))
  put(0, 'RIFF'); view.setUint32(4, 36 + declared, true); put(8, 'WAVE'); put(12, 'fmt ')
  view.setUint32(16, 16, true); view.setUint16(20, kind, true); view.setUint16(22, channels, true)
  view.setUint32(24, rate, true); view.setUint32(28, rate * channels * bits / 8, true)
  view.setUint16(32, channels * bits / 8, true); view.setUint16(34, bits, true)
  put(36, 'data'); view.setUint32(40, declared, true)
  return { buffer, view }
}

describe('a WAV file', () => {
  it('comes back as it went in', () => {
    const samples = Int16Array.from([0, 1, -1, 32767, -32768, 1234])
    const wav = encodeWav(samples, 48000)
    expect(wav.byteLength).toBe(44 + 12)
    expect(decodeWav(wav)).toEqual({ sampleRate: 48000, channels: 1, samples })
  })

  it('is read when the recorder never filled in its length', () => {
    const { buffer, view } = header(1, 1, 44100, 16, 8, 0xFFFFFFFF)
    view.setInt16(44, 100, true); view.setInt16(46, -100, true); view.setInt16(48, 5, true); view.setInt16(50, 6, true)
    expect([...decodeWav(buffer).samples]).toEqual([100, -100, 5, 6])
    const empty = header(1, 1, 44100, 16, 4, 0)
    empty.view.setInt16(44, 7, true); empty.view.setInt16(46, 8, true)
    expect([...decodeWav(empty.buffer).samples]).toEqual([7, 8])
  })

  it('folds two channels into one', () => {
    const { buffer, view } = header(1, 2, 48000, 16, 8)
    view.setInt16(44, 1000, true); view.setInt16(46, 3000, true); view.setInt16(48, -500, true); view.setInt16(50, -1500, true)
    expect(decodeWav(buffer)).toMatchObject({ channels: 2, samples: Int16Array.from([2000, -1000]) })
  })

  it('reads floats and 24-bit samples', () => {
    const floats = header(3, 1, 48000, 32, 8)
    floats.view.setFloat32(44, 0.5, true); floats.view.setFloat32(48, -2, true)
    expect([...decodeWav(floats.buffer).samples]).toEqual([16384, -32768])
    const deep = header(1, 1, 48000, 24, 6)
    deep.view.setUint8(44, 0x00); deep.view.setUint8(45, 0x00); deep.view.setUint8(46, 0x40)   //  0.5
    deep.view.setUint8(47, 0x00); deep.view.setUint8(48, 0x00); deep.view.setUint8(49, 0xC0)   // -0.5
    expect([...decodeWav(deep.buffer).samples]).toEqual([16384, -16384])
  })

  it('skips the chunks it does not need', () => {
    const inner = encodeWav(Int16Array.from([9, 8, 7]), 22050)
    const out = new Uint8Array(inner.byteLength + 12)
    out.set(new Uint8Array(inner, 0, 36), 0)
    out.set([...'LIST'].map(c => c.charCodeAt(0)), 36)
    new DataView(out.buffer).setUint32(40, 3, true)   // an odd-sized chunk is padded to an even one
    out.set([1, 2, 3, 0], 44)
    out.set(new Uint8Array(inner, 36), 48)
    expect([...decodeWav(out.buffer).samples]).toEqual([9, 8, 7])
  })

  it('refuses what is not a WAV', () => {
    expect(() => decodeWav(new ArrayBuffer(8))).toThrow('not-a-wav')
    expect(() => decodeWav(new TextEncoder().encode('RIFFxxxxWAVEnope').buffer)).toThrow('not-a-wav')
    expect(() => decodeWav(header(1, 1, 48000, 8, 4).buffer)).toThrow('wav-format')
  })
})
