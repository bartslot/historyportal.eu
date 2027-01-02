// The tiles' shared pictures (2026-12, "please make it smooth when zooming in"): one texture for all tiles that show the same
// pictures, and what goes to the GPU is byte for byte what MapLibre would have sent.
import { describe, expect, it, vi } from 'vitest'
import { LEAST_PIXELS, atlasKey, layIcon, layPattern, readyPattern, sharePictures } from '../tile-pictures.js'

class Picture {
  constructor ({ width, height }, data) { this.width = width; this.height = height; this.data = data ?? new Uint8Array(width * height * 4) }
  clone () { return new Picture(this, new Uint8Array(this.data)) }
}
const noise = (w, h, seed = 1) => { let s = seed; return new Picture({ width: w, height: h }, Uint8Array.from({ length: w * h * 4 }, () => (s = (s * 1103515245 + 12345) & 0x7fffffff) >> 16 & 255)) }
/** Pixel by pixel, what MapLibre's ImageAtlas does with a pattern: the picture, and a border from its opposite edges. */
const byHand = (W, H, src, { x, y }) => {
  const out = new Picture({ width: W, height: H }), put = (sx, sy, dx, dy) => { for (let k = 0; k < 4; k++) out.data[(dy * W + dx) * 4 + k] = src.data[(sy * src.width + sx) * 4 + k] }
  const { width: w, height: h } = src
  for (let j = 0; j < h; j++) { for (let i = 0; i < w; i++) put(i, j, x + 1 + i, y + 1 + j); put(w - 1, j, x, y + 1 + j); put(0, j, x + 1 + w, y + 1 + j) }
  for (let i = 0; i < w; i++) { put(i, h - 1, x + 1 + i, y); put(i, 0, x + 1 + i, y + 1 + h) }
  return out
}
const premultiplied = (d) => { const o = new Uint8Array(d.length); for (let i = 0; i < d.length; i += 4) { for (let k = 0; k < 3; k++) o[i + k] = Math.round(d[i + k] * d[i + 3] / 255); o[i + 3] = d[i + 3] } return o }

describe('pictures laid as MapLibre lays them', () => {
  it('a pattern with its border', () => {
    const src = noise(5, 4), out = new Picture({ width: 12, height: 9 })
    layPattern(out, src, { x: 3, y: 2 })
    expect(out.data).toEqual(byHand(12, 9, src, { x: 3, y: 2 }).data)
  })
  it('an icon without one', () => {
    const src = noise(3, 2), out = new Picture({ width: 8, height: 6 })
    layIcon(out, src, { x: 1, y: 1 })
    expect([...out.data.subarray((2 * 8 + 2) * 4, (2 * 8 + 5) * 4)]).toEqual([...src.data.subarray(0, 12)])
    expect(out.data.reduce((n, v) => n + (v ? 1 : 0), 0)).toBe(src.data.reduce((n, v) => n + (v ? 1 : 0), 0))
  })
  it('and ready-made for the GPU, once', () => {
    const src = noise(6, 6, 9), r = readyPattern(src)
    expect(r.data).toEqual(premultiplied(byHand(8, 8, src, { x: 0, y: 0 }).data))
    expect(readyPattern(src)).toBe(r)
  })
})

/** As much of MapLibre as the module leans on. */
const world = () => {
  const made = []
  class Texture {
    constructor (image) { this.size = [image.width, image.height]; this.pixels = image.data ? premultiplied(image.data) : new Uint8Array(image.width * image.height * 4); this.alive = true; made.push(this) }
    update (img, { premultiply }, { x, y }) { const d = premultiply === false ? img.data : premultiplied(img.data); for (let j = 0; j < img.height; j++) this.pixels.set(d.subarray(j * img.width * 4, (j + 1) * img.width * 4), ((y + j) * this.size[0] + x) * 4) }
    destroy () { this.alive = false }
  }
  class Tile {
    upload () { if (this.imageAtlas && !this.imageAtlas.uploaded) { this.imageAtlasTexture = new Texture(this.imageAtlas.image); this.imageAtlas.uploaded = true } }
    unloadVectorData () { this.imageAtlasTexture?.destroy(); this.imageAtlasTexture = null; this.imageAtlas = null }
  }
  const manager = { images: {}, addImage (id, i) { this.images[id] = i }, updateImage (id, i) { this.images[id] = i },
    cloneImages () { return Object.fromEntries(Object.entries(this.images).map(([k, v]) => [k, v.data.clone()])) } }
  const context = {}, first = new Tile()
  const map = { style: { imageManager: manager, tileManagers: { a: { _inViewTiles: { getAllTiles: () => [first] } } } }, painter: { context }, on: vi.fn(), off: vi.fn() }
  // a tile cut by the worker: the pictures as getImages gave them to it, packed side by side
  const cut = (...ids) => {
    const t = new Tile(); let x = 0
    const at = Object.fromEntries(ids.map((id) => { const { width: w, height: h } = manager.images[id].data, p = { version: manager.images[id].version, paddedRect: { x, y: 0, w: w + 2, h: h + 2 } }; x += w + 2; return [id, p] }))
    const image = new Picture({ width: x, height: Math.max(...ids.map((id) => manager.images[id].data.height + 2)) })
    for (const id of ids) layPattern(image, manager.images[id].data.clone(), at[id].paddedRect)
    t.imageAtlas = { image, iconPositions: {}, patternPositions: at, uploaded: false }
    return t
  }
  return { map, manager, context, made, cut }
}
const S = Math.ceil(Math.sqrt(LEAST_PIXELS))
const expected = (w, ids) => { let x = 0; const all = ids.map((id) => { const d = w.manager.images[id].data, r = [d, x]; x += d.width + 2; return r }), out = new Uint8Array(x * (S + 2) * 4)
  for (const [d, at] of all) { const one = byHand(x, S + 2, d, { x: at, y: 0 }).data; for (let i = 0; i < out.length; i++) out[i] ||= one[i] } return premultiplied(out) }

describe('one texture for all tiles with the same pictures', () => {
  it('the same bytes as without, made once, gone when nobody has used it for a while', () => {
    const w = world()
    w.manager.addImage('paper', { version: 0, data: noise(S, S) })
    w.manager.addImage('small', { version: 0, data: noise(4, 4, 3) })
    expect(sharePictures(w.map)).toBe(true)
    w.manager.addImage('stone', { version: 0, data: noise(S, S, 5) })
    expect(w.manager.images.paper.data.clone().data.some(Boolean)).toBe(false)     // the worker is not sent the pixels
    expect(w.manager.images.small.data.clone().data.some(Boolean)).toBe(true)
    expect(w.manager.cloneImages().paper.data.some(Boolean)).toBe(true)            // a lost context gets the real ones
    const a = w.cut('paper', 'stone'), b = w.cut('paper', 'stone'), c = w.cut('paper'), mixed = w.cut('paper', 'small')
    for (const t of [a, b, c, mixed]) t.upload(w.context)
    expect(w.made.length).toBe(3)
    expect(a.imageAtlasTexture).toBe(b.imageAtlasTexture)
    expect(a.imageAtlasTexture.pixels).toEqual(expected(w, ['paper', 'stone']))
    expect(mixed.imageAtlasTexture.pixels).toEqual(expected(w, ['paper', 'small']))
    const shared = a.imageAtlasTexture
    a.unloadVectorData()
    expect(shared.alive).toBe(true)
    b.unloadVectorData()
    expect(shared.alive).toBe(true)                                                 // parked for the next flight
    const again = w.cut('paper', 'stone'); again.upload(w.context)
    expect(again.imageAtlasTexture).toBe(shared)
    again.unloadVectorData()
    for (let i = 0; i < 9; i++) { w.manager.addImage(`p${i}`, { version: 0, data: noise(S, S, 20 + i) }); const t = w.cut(`p${i}`); t.upload(w.context); t.unloadVectorData() }
    expect(shared.alive).toBe(false)
  })
  it('a picture added anew under its old name is not mistaken for the old one', () => {
    const w = world()
    sharePictures(w.map)
    w.manager.addImage('stone', { version: 0, data: noise(S, S, 5) })
    const a = w.cut('stone'); a.upload(w.context)
    w.manager.images = {}
    w.manager.addImage('stone', { version: 0, data: noise(S, S, 6) })
    const b = w.cut('stone'); b.upload(w.context)
    expect(b.imageAtlasTexture).not.toBe(a.imageAtlasTexture)
    expect(b.imageAtlasTexture.pixels).toEqual(expected(w, ['stone']))
  })
  it('leaves a map it does not know alone', () => {
    expect(sharePictures({})).toBe(false)
    expect(sharePictures({ style: { imageManager: { images: {} } }, painter: { context: {} } })).toBe(false)
  })
  it('names a texture by its pictures, versions and places', () => {
    const atlas = (v, x) => ({ image: { width: 9, height: 9 }, iconPositions: {}, patternPositions: { a: { version: v, paddedRect: { x, y: 0, w: 3, h: 3 } } } })
    expect(new Set([atlasKey(atlas(0, 0)), atlasKey(atlas(1, 0)), atlasKey(atlas(0, 1)), atlasKey(atlas(0, 0))]).size).toBe(3)
  })
})
