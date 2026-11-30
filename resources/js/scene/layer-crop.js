/**
 * layer-crop.js — a picture layer cropped from its sides (Bart 2026-11-30: "can I easily mask (crop) the asset
 * image from the mask section?"). The four round handles in the middle of the sides crop; the corners still resize.
 *
 * A crop is how much of the picture is hidden on each side, as a share of the picture: { l, t, r, b }, each 0..0.9,
 * with at least a tenth left across and down. The picture file is never touched, so the Mask tab's Reset brings
 * the whole picture back. The layer's `height` (and `width`) stay the size of the WHOLE picture; the layer's box on
 * the stage is the part that is left, and the picture keeps its place while a side moves (ArtworkOverlay moves x/y
 * by the same amount). The server keeps the same rules: App\Services\Support\LayerCrop.
 *
 * Drawn without wrapping the <img> (sit-in-scene.js and layer-frames.js look for it as the body's own child): the
 * picture overflows the box and a clip-path hides what is cropped. A painted paper edge (paper-edge.js) is fitted to
 * the part that is left, so the soft edge follows the crop rather than being cut off by it.
 */

export const MAX_CROP = 0.9
const SIDES = ['l', 't', 'r', 'b']
const round = (v) => Math.round(v * 10000) / 10000

/** A crop with every side clamped, or null when nothing is cropped (or the value is junk). */
export function normalizeCrop (c) {
  if (!c || typeof c !== 'object') return null
  const v = Object.fromEntries(SIDES.map((k) => {
    const n = Number(c[k])
    return [k, Number.isFinite(n) ? Math.min(MAX_CROP, Math.max(0, n)) : 0]
  }))
  // At least a tenth of the picture stays across and down: the side being dragged gives way.
  if (v.l + v.r > MAX_CROP) { const k = MAX_CROP / (v.l + v.r); v.l *= k; v.r *= k }
  if (v.t + v.b > MAX_CROP) { const k = MAX_CROP / (v.t + v.b); v.t *= k; v.b *= k }
  for (const k of SIDES) v[k] = round(v[k])
  return SIDES.some((k) => v[k] > 0) ? v : null
}

/** The share of the picture that is left, across (fx) and down (fy). 1, 1 for no crop. */
export function cropFactors (crop) {
  const c = normalizeCrop(crop)
  return c ? { fx: 1 - c.l - c.r, fy: 1 - c.t - c.b } : { fx: 1, fy: 1 }
}

/** Two crops the same (null and an all-zero crop are the same). */
export function sameCrop (a, b) {
  const x = normalizeCrop(a)
  const y = normalizeCrop(b)
  return x === y || (!!x && !!y && SIDES.every((k) => x[k] === y[k]))
}

/** A point of the box that is left (0..1 across and down) as a point of the whole picture. */
export function boxToPicture (crop, fx, fy) {
  const c = normalizeCrop(crop)
  if (!c) return { fx, fy }
  return { fx: c.l + fx * (1 - c.l - c.r), fy: c.t + fy * (1 - c.t - c.b) }
}

/**
 * One side dragged: `side` is 'l', 't', 'r' or 'b'; `dx`, `dy` are how far the hand moved in the picture's own
 * axes (already turned back from the layer's rotation and mirroring), as shares of the WHOLE picture. Returns the
 * new crop (null: nothing cropped) and how far the middle of the box moved, in shares of the whole picture, so the
 * caller can keep the rest of the picture where it is.
 */
export function dragSide (crop, side, dx, dy) {
  const c = normalizeCrop(crop) ?? { l: 0, t: 0, r: 0, b: 0 }
  const next = { ...c }
  if (side === 'l') next.l = Math.min(MAX_CROP - c.r, Math.max(0, c.l + dx))
  if (side === 'r') next.r = Math.min(MAX_CROP - c.l, Math.max(0, c.r - dx))
  if (side === 't') next.t = Math.min(MAX_CROP - c.b, Math.max(0, c.t + dy))
  if (side === 'b') next.b = Math.min(MAX_CROP - c.t, Math.max(0, c.b - dy))
  const out = normalizeCrop(next)
  return { crop: out, shift: centreShift(c, out) }
}

/** How far the middle of the box moves from crop `a` to crop `b`, in shares of the whole picture. */
export function centreShift (a, b) {
  const x = normalizeCrop(a) ?? { l: 0, t: 0, r: 0, b: 0 }
  const y = normalizeCrop(b) ?? { l: 0, t: 0, r: 0, b: 0 }
  return {
    dx: (y.l - y.r - (x.l - x.r)) / 2,
    dy: (y.t - y.b - (x.t - x.b)) / 2,
  }
}

/** A shift in the picture's own axes as a shift on the screen: mirrored, then turned like the layer. */
export function toScreen (dx, dy, { rotation = 0, flipX = false, flipY = false } = {}) {
  const x = flipX ? -dx : dx
  const y = flipY ? -dy : dy
  const a = (rotation * Math.PI) / 180
  return { x: x * Math.cos(a) - y * Math.sin(a), y: x * Math.sin(a) + y * Math.cos(a) }
}

/** A move on the screen in the picture's own axes: turned back, then mirrored (toScreen undone). */
export function fromScreen (x, y, { rotation = 0, flipX = false, flipY = false } = {}) {
  const a = (-rotation * Math.PI) / 180
  const dx = x * Math.cos(a) - y * Math.sin(a)
  const dy = x * Math.sin(a) + y * Math.cos(a)
  return { dx: flipX ? -dx : dx, dy: flipY ? -dy : dy }
}

const pct = (v) => `${round(v * 100)}%`

/**
 * Draw the crop on a layer's <img>: the picture overflows the box (which the caller sizes to the part that is
 * left) and a clip-path hides the rest; a painted edge's mask is fitted to that part. With no crop the img gets
 * its usual in-flow styles back. `stretched`: the layer has its own width, so the picture fills the box across.
 */
export function applyCropToImg (img, crop, { stretched = false } = {}) {
  if (!img) return
  const c = normalizeCrop(crop)
  const s = img.style
  const host = img.parentElement
  if (!c) {
    for (const p of ['position', 'left', 'top', 'clip-path', 'mask-size', 'mask-position', '-webkit-mask-size', '-webkit-mask-position']) s.removeProperty(p)
    s.height = '100%'
    s.width = stretched ? '100%' : 'auto'
    s.maxWidth = stretched ? '' : 'none'
    if (host?.dataset.cropHost) { host.style.removeProperty('position'); delete host.dataset.cropHost }
    return
  }
  const fx = 1 - c.l - c.r
  const fy = 1 - c.t - c.b
  if (host && !host.style.position) { host.style.position = 'relative'; host.dataset.cropHost = '1' }
  s.position = 'absolute'
  s.maxWidth = 'none'
  s.width = pct(1 / fx)
  s.height = pct(1 / fy)
  s.left = pct(-c.l / fx)
  s.top = pct(-c.t / fy)
  s.clipPath = `inset(${pct(c.t)} ${pct(c.r)} ${pct(c.b)} ${pct(c.l)})`
  // The paper edge (app.css .paper-edge, size 100% 100%) over the part that is left: its size is that part, and a
  // background-position percentage p puts it (box - size) * p in, so p = l / (l + r).
  const size = `${pct(fx)} ${pct(fy)}`
  const pos = `${c.l + c.r > 0 ? pct(c.l / (c.l + c.r)) : '50%'} ${c.t + c.b > 0 ? pct(c.t / (c.t + c.b)) : '50%'}`
  s.setProperty('mask-size', size)
  s.setProperty('-webkit-mask-size', size)
  s.setProperty('mask-position', pos)
  s.setProperty('-webkit-mask-position', pos)
}

/** The whole picture, faint, behind the box while a side is dragged: what the handle can bring back. */
export function ghostCss (crop, url) {
  const c = normalizeCrop(crop) ?? { l: 0, t: 0, r: 0, b: 0 }
  const fx = 1 - c.l - c.r
  const fy = 1 - c.t - c.b
  return `position:absolute; pointer-events:none; left:${pct(-c.l / fx)}; top:${pct(-c.t / fy)};
    width:${pct(1 / fx)}; height:${pct(1 / fy)}; opacity:0.35; outline:1px dashed rgba(56,189,248,0.9);
    background:url("${String(url).replace(/"/g, '%22')}") center / 100% 100% no-repeat;`
}
