import { describe, expect, it, vi } from 'vitest'
import { rememberBounds, rememberTerrainCoords, remembered } from '../terrain-coords.js'

const tile = (key) => ({ key })
/** MapLibre's own shape: for every terrain tile in view that has to do with the tile, a coordinate. */
const own = vi.fn(function (tileID) { const out = {}; for (const k of this._renderableTilesKeys) if ((k + tileID.key.length) % 2) out[k] = { of: tileID.key, on: this._tiles[k].tileID }; return out })
const manager = (keys) => ({ _renderableTilesKeys: keys, _tiles: Object.fromEntries([1, 2, 3, 4, 5].map((k) => [k, { tileID: `t${k}` }])) })

describe('what lies on which piece of the hills', () => {
  it('is answered as MapLibre does, and worked out once', () => {
    const ask = remembered(own), m = manager([1, 2, 3])
    own.mockClear()
    const a = ask.call(m, tile('x')), calls = own.mock.calls.length
    expect(a).toEqual(own.call(m, tile('x')))
    m._renderableTilesKeys = [1, 2, 3]                 // the next frame: a new list of the same tiles
    own.mockClear()
    expect(ask.call(m, tile('x'))).toBe(a)
    expect(own).not.toHaveBeenCalled()
    expect(calls).toBe(3)
  })
  it('another set of tiles is another answer, with only the new pair asked', () => {
    const ask = remembered(own), m = manager([1, 2, 3])
    ask.call(m, tile('x'))
    m._renderableTilesKeys = [2, 3, 5]
    own.mockClear()
    const b = ask.call(m, tile('x'))
    expect(own).toHaveBeenCalledTimes(1)
    expect(b).toEqual(own.call(m, tile('x')))
    m._renderableTilesKeys = [1, 2, 3]
    expect(ask.call(m, tile('x'))).toEqual(own.call(m, tile('x')))
    expect(ask.call(manager([4]), tile('x'))).toEqual(own.call(manager([4]), tile('x')))   // each map its own memory
  })
})

describe('how high the ground of a tile reaches', () => {
  it('is asked once until forgotten, and never without the hills', () => {
    let height = 1
    const proto = { getTileBoundingVolume: vi.fn((t, w, e, o) => ({ t, w, e, height, o })) }, raw = proto.getTileBoundingVolume, forget = rememberBounds(proto), hills = {}
    const id = { z: 3, x: 1, y: 2 }, a = proto.getTileBoundingVolume(id, 0, 5, { terrain: hills })
    expect(proto.getTileBoundingVolume({ ...id }, 0, 5, { terrain: hills })).toBe(a)
    expect(proto.getTileBoundingVolume(id, 1, 5, { terrain: hills })).not.toBe(a)
    height = 2
    forget()
    expect(proto.getTileBoundingVolume(id, 0, 5, { terrain: hills }).height).toBe(2)
    expect(proto.getTileBoundingVolume(id, 0, 5, { terrain: {} })).not.toBe(a)
    raw.mockClear()
    proto.getTileBoundingVolume(id, 0, 5, {}); proto.getTileBoundingVolume(id, 0, 5, {})
    expect(raw).toHaveBeenCalledTimes(2)
  })
  it('a map without hills, or another MapLibre, is left as it is', () => {
    const map = { on: vi.fn(), off: vi.fn() }
    rememberTerrainCoords(map); rememberTerrainCoords(map)
    const render = map.on.mock.calls.find(([n]) => n === 'render')[1]
    expect(() => render()).not.toThrow()
    map.terrain = { tileManager: {} }
    expect(() => render()).not.toThrow()
  })
})
