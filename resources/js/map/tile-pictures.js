/**
 * The big pictures of a map (the chart's papers, a town's paving) copied once, not once per tile.
 *
 * MapLibre gives every tile its own packed copy of each pattern it draws: the picture is copied for the worker, packed there,
 * premultiplied here and sent to the GPU, 4 MB each time for one of the chart's papers. One flight down to a town did that some
 * seventy times (2026-12-24: 300 MB of copies, a sixth of the main thread's time in the flight). Every copy with the same
 * pictures in it is the same texture, so here the tiles share one: the worker gets an empty picture of the right size (it only
 * needs the places), and the first tile makes the texture for all.
 *
 * It leans on MapLibre's insides (6.14: ImageManager, Tile.upload), so sharePictures looks for each of them first and leaves the
 * map as it is when one is not there. What is drawn does not change by a pixel.
 */

/** Pictures with fewer pixels than this are left to MapLibre: their copies cost nothing. */
export const LEAST_PIXELS = 200 * 200
/** Textures no tile uses any more that are kept for the next flight. */
const KEEP = 8

const registries = new WeakMap()   // GL context wrapper -> { textures, idle }
const sources = new WeakMap()      // ImageManager -> Map("id@version" -> RGBAImage)
const patchedTiles = new WeakSet()

const managerOf = new WeakMap()    // GL context wrapper -> ImageManager

/** The pictures an atlas holds, [id, version, place], icons first, as MapLibre packs them. */
const picturesIn = (atlas) => [['iconPositions', layIcon], ['patternPositions', layPattern]].flatMap(([k, lay]) => Object.entries(atlas[k] ?? {}).map(([id, p]) => ({ id, version: p.version, rect: p.paddedRect, lay })))

/** What makes two atlases the same texture: the same pictures, of the same version, in the same places. */
export const atlasKey = (atlas) => [atlas.image.width, atlas.image.height, ...picturesIn(atlas).map(({ id, version, rect: r }) => `${id}@${version}:${r.x},${r.y},${r.w},${r.h}`)].join('|')

/** Lay picture `src` in `out` at a pattern's place, with the one-pixel border that lets it repeat (as MapLibre's ImageAtlas does). */
export function layPattern (out, src, rect) {
  const { width: w, height: h, data } = src, W = out.width
  for (let y = -1; y <= h; y++) {
    const from = ((y + h) % h) * w * 4, to = ((rect.y + 1 + y) * W + rect.x + 1) * 4
    out.data.set(data.subarray(from, from + w * 4), to)
    // the corners stay clear, as MapLibre leaves them
    if (y < 0 || y >= h) continue
    out.data.set(data.subarray(from + (w - 1) * 4, from + w * 4), to - 4)
    out.data.set(data.subarray(from, from + 4), to + w * 4)
  }
}

/** ... and at an icon's place, which has no border. */
export function layIcon (out, src, rect) {
  const w = src.width * 4
  for (let y = 0; y < src.height; y++) out.data.set(src.data.subarray(y * w, (y + 1) * w), ((rect.y + 1 + y) * out.width + rect.x + 1) * 4)
}

/** Pictures ready to go up: with the border of a pattern, their colours multiplied by their alpha as the GPU wants them. */
const ready = new WeakMap()          // RGBAImage -> { width, height, data }
export function readyPattern (src) {
  let r = ready.get(src)
  if (!r) {
    r = { width: src.width + 2, height: src.height + 2, data: new Uint8Array((src.width + 2) * (src.height + 2) * 4) }
    layPattern(r, src, { x: 0, y: 0 })
    const d = r.data
    for (let i = 0; i < d.length; i += 4) { const a = d[i + 3]; if (a === 255) continue; d[i] = Math.round(d[i] * a / 255); d[i + 1] = Math.round(d[i + 1] * a / 255); d[i + 2] = Math.round(d[i + 2] * a / 255) }
    ready.set(src, r)
  }
  return r
}

/** The tile gives its shared texture back; one that nobody uses waits its turn to be deleted. */
function release (reg, entry) {
  if (--entry.uses > 0) return
  reg.idle.push(entry)
  while (reg.idle.length > KEEP) {
    const old = reg.idle.shift()
    if (old.uses > 0) continue          // taken up again meanwhile
    reg.textures.delete(old.key)
    old.destroy()
  }
}

/** Before a tile sends its atlas up: give it the shared texture, or make its atlas whole so that its texture can be shared. */
function share (tile, context, upload) {
  const atlas = tile.imageAtlas
  const manager = managerOf.get(context)
  const known = manager && sources.get(manager)
  const all = known && atlas.image && !atlas.haveRenderCallbacks?.length ? picturesIn(atlas) : []
  const big = all.filter((p) => known.has(`${p.id}@${p.version}`))
  if (!big.length) { upload(); return }
  let reg = registries.get(context)
  if (!reg) registries.set(context, reg = { textures: new Map(), idle: [] })
  const key = atlasKey(atlas)
  let entry = reg.textures.get(key)
  if (!entry) {
    const patterns = big.length === all.length && big.every((p) => p.lay === layPattern)
    if (patterns) atlas.image = { width: atlas.image.width, height: atlas.image.height, data: null }   // an empty texture, filled below
    else for (const p of big) p.lay(atlas.image, known.get(`${p.id}@${p.version}`), p.rect)
    upload()
    const texture = tile.imageAtlasTexture
    if (patterns) for (const p of big) texture.update(readyPattern(known.get(`${p.id}@${p.version}`)), { premultiply: false }, { x: p.rect.x, y: p.rect.y })
    entry = { key, texture, uses: 0, destroy: texture.destroy.bind(texture) }
    reg.textures.set(key, entry)
    texture.destroy = () => {}          // a tile that goes does not take it along: Tile.unloadVectorData is followed by release
  } else {
    tile.imageAtlasTexture = entry.texture
    atlas.uploaded = true
    upload()                            // its buckets
  }
  atlas.image = { width: atlas.image.width, height: atlas.image.height, data: null }   // 4 MB a tile, not looked at again
  entry.uses++
  reg.idle = reg.idle.filter((e) => e !== entry)
  tile._sharedPictures = { reg, entry }
}

function patchTile (proto) {
  if (patchedTiles.has(proto)) return true
  if (typeof proto?.upload !== 'function' || typeof proto.unloadVectorData !== 'function') return false
  patchedTiles.add(proto)
  const letGo = (tile) => { const s = tile._sharedPictures; if (s) { tile._sharedPictures = null; release(s.reg, s.entry) } }
  const upload = proto.upload, unload = proto.unloadVectorData
  proto.upload = function (context) {
    if (!this.imageAtlas || this.imageAtlas.uploaded) { upload.call(this, context); return }
    const before = this._sharedPictures   // a tile cut again brings a new atlas; its old texture is let go once the new one is in
    this._sharedPictures = null
    share(this, context, () => upload.call(this, context))
    if (before) release(before.reg, before.entry)
  }
  proto.unloadVectorData = function () { unload.call(this); letGo(this) }
  return true
}

/**
 * Share the big pictures of this map's tiles. Safe to call twice.
 * @param {import('maplibre-gl').Map} map
 * @returns {boolean} false where this MapLibre is not the one it knows (the map then works as before)
 */
export function sharePictures (map) {
  const style = map?.style, manager = style?.imageManager, context = map?.painter?.context
  if (!manager || !context || !manager.images || typeof manager.cloneImages !== 'function' || typeof manager.addImage !== 'function' || typeof manager.updateImage !== 'function') return false
  if (sources.has(manager)) return true
  const managers = style.tileManagers
  if (!managers) return false
  let whole = false                    // a lost context asks for real copies (cloneImages)
  const known = new Map()
  const forget = (name) => { const t = registries.get(context)?.textures; for (const key of t?.keys() ?? []) if (key.includes(`|${name}:`)) t.delete(key) }
  const hollow = (id) => {
    const image = manager.images[id], pic = image?.data
    if (!pic?.data || pic.width * pic.height < LEAST_PIXELS || image.sdf || image.userImage?.render || image.isWebGLImage || Object.hasOwn(pic, 'clone')) return
    const Picture = pic.constructor, real = pic.clone
    // not a property the worker would be sent
    Object.defineProperty(pic, 'clone', { enumerable: false, configurable: true, value () {
      if (whole || manager.images[id]?.data !== pic) return real.call(pic)
      const name = `${id}@${manager.images[id].version}`
      if (known.has(name) && known.get(name) !== pic) forget(name)   // taken away and added anew, another picture under the same name
      known.set(name, pic)
      return new Picture({ width: pic.width, height: pic.height })   // zeroes: no copy
    } })
  }
  const start = (proto) => {
    if (sources.has(manager)) return true
    if (!patchTile(proto)) return false
    sources.set(manager, known)
    managerOf.set(context, manager)
    const add = manager.addImage, update = manager.updateImage, clones = manager.cloneImages
    manager.addImage = function (id, ...a) { const r = add.call(this, id, ...a); hollow(id); return r }
    manager.updateImage = function (id, ...a) { const r = update.call(this, id, ...a); hollow(id); return r }
    manager.cloneImages = function () { whole = true; try { return clones.call(this) } finally { whole = false } }
    for (const id of Object.keys(manager.images)) hollow(id)
    return true
  }
  // a tile of the map leads to its class
  for (const m of Object.values(managers)) { const t = m._inViewTiles?.getAllTiles?.()[0]; if (t) return start(Object.getPrototypeOf(t)) }
  const first = (e) => { if (!e.tile) return; map.off('dataloading', first); if (map.style === style) start(Object.getPrototypeOf(e.tile)) }
  map.on('dataloading', first)
  return true
}
