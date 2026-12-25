/**
 * ArtworkOverlay — editor-only layer for clipart/artwork placed ON TOP of a scene.
 *
 * The wizard renders each artwork layer here as a free-positioned, draggable, scalable
 * element (centre-anchored, positions stored as % of the stage so they survive resize).
 * This is the EDIT surface; playback renders the same layers through ParallaxScene with
 * the parallax motion added. Interaction mirrors TextOverlayLayer:
 *   • drag anywhere on the layer to move it (x/y %)
 *   • drag a corner handle to scale it; the Format panel sets the same values numerically
 *   • a press selects it (sky ring), broadcast via `scene-object-selected`
 *   • magnetic snap to ruler guides via window.__guides.snap
 *
 * Layers: [{ asset_id, url, x, y, scale, height, kind }]. Positions/scale persist through
 * the onChange(assetId, { x, y, scale }) callback (a batched Livewire save).
 *
 * Map anchoring: over a live map a layer can be pinned to a PLACE rather than to the stage —
 * `anchor: 'map'` plus a lng/lat. The host wires the same projector the text layer uses
 * (setProjector / refreshPositions), so an icon dropped on Cairo stays on Cairo through every
 * pan and zoom instead of sliding off it.
 */
import { playEntrance, playExit } from './animations.js'
import { isYouTubeSrc, lessonYouTubeSrc, controlYouTube } from './youtube-control.js'
import { t } from '../i18n.js'
import { handleCss, cropHandleCss } from './stage-handle.js'
import { normalizeCrop, cropFactors, sameCrop, boxToPicture, dragSide, fromScreen, toScreen, centreShift, applyCropToImg, ghostCss } from './layer-crop.js'
import { passPress } from './pass-press.js'
import { applyLayerFilter } from './layer-filters.js'
import { alphaAt, DRAWN_ALPHA, loadAlphaMask, picturePoint } from './diorama/alpha-mask.js'
import { applyAmbient, trackStage } from './ambient.js'
import { loadDepth, applyOcclusion, clearOcclusion, fitHeight, OCC } from './occlusion.js'
import { SIT_KEYS, sitSpec, renderSitIn, backdropPixels, sampleColours, registerSitTuner, applyFoamSpeed, hullSpan } from './sit-in-scene.js'
import { mountFrames, showFrame, syncFrames } from './layer-frames.js'
import { ARROW_KEYS, ARROW_LIMITS, arrowParams, arrowPaths, arrowHandles, bendFromPoint, shaftFromPoint, headFromPoint } from './arrow-shape.js'
import { normalizeGroup, composeMember, releaseMember, localDelta, groupPivotAt, moveGroupPivot, layerPivot, layerTransform, moveLayerPivot, layerPivotAt, GROUP_FIELDS } from './art-groups.js'

const DRAG_THRESHOLD_PX = 4
const SVG_NS = 'http://www.w3.org/2000/svg'
/** The arrow's handles: name, tooltip, cursor. Start and end are the dots; the rest shape the arrow. */
const ARROW_HANDLES = [
  ['start', 'Drag to move the start', 'move'],
  ['end', 'Drag to move the end', 'move'],
  ['bend', 'Drag to bend the arrow', 'ns-resize'],
  ['shaft', 'Drag to change the width', 'ew-resize'],
  ['head', 'Drag to change the head size', 'nwse-resize'],
]
const clampRange = (v, [lo, hi]) => Math.min(hi, Math.max(lo, v))
const roundTo = (v, scale) => Math.round(v * scale) / scale
const svgPath = (attrs) => {
  const el = document.createElementNS(SVG_NS, 'path')
  for (const [k, v] of Object.entries({ 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...attrs })) el.setAttribute(k, v)
  return el
}
const MIN_SCALE = 0.2
// A layer may be blown up to 6x its base height — a teacher zooming into one detail of a
// painting, or filling the stage with a single figure. The cap only exists to stop a runaway
// drag, not because anything breaks above it.
const MAX_SCALE = 6

/**
 * Resize handles: four corners and four edges. Dragging any of them keeps the OPPOSITE side
 * anchored, so the layer grows toward the hand rather than about its centre.
 *
 * `axis` is which measurement drives the new size. A layer stores ONE size (scale, applied to its
 * height) and takes its width from the image's aspect, so every handle resizes proportionally —
 * an edge cannot stretch one side without a second stored dimension, and stretching a painting
 * out of shape isn't something to offer a teacher by accident.
 */
const HANDLES = [
  { name: 'tl', axis: 'both', pos: 'top:-5px; left:-5px;', cursor: 'nwse-resize' },
  { name: 'tr', axis: 'both', pos: 'top:-5px; right:-5px;', cursor: 'nesw-resize' },
  { name: 'bl', axis: 'both', pos: 'bottom:-5px; left:-5px;', cursor: 'nesw-resize' },
  { name: 'br', axis: 'both', pos: 'bottom:-5px; right:-5px;', cursor: 'nwse-resize' },
  { name: 'n', axis: 'y', pos: 'top:-5px; left:calc(50% - 5px);', cursor: 'ns-resize' },
  { name: 's', axis: 'y', pos: 'bottom:-5px; left:calc(50% - 5px);', cursor: 'ns-resize' },
  { name: 'w', axis: 'x', pos: 'left:-5px; top:calc(50% - 5px);', cursor: 'ew-resize' },
  { name: 'e', axis: 'x', pos: 'right:-5px; top:calc(50% - 5px);', cursor: 'ew-resize' },
]

/**
 * On a picture the four middle handles crop instead (Bart 2026-11-30: "the crop can be the top middle, left middle,
 * bottom middle and right middle handles ... the corners are still the rounded ones"). Drawn as short bars, so a
 * crop handle never looks like a resize dot. `side` is the crop side it moves (layer-crop.js).
 */
const CROP_HANDLES = [
  { side: 't', pos: 'top:-3px; left:calc(50% - 9px);', cursor: 'ns-resize', across: true },
  { side: 'b', pos: 'bottom:-3px; left:calc(50% - 9px);', cursor: 'ns-resize', across: true },
  { side: 'l', pos: 'left:-3px; top:calc(50% - 9px);', cursor: 'ew-resize', across: false },
  { side: 'r', pos: 'right:-3px; top:calc(50% - 9px);', cursor: 'ew-resize', across: false },
]

/** A picture layer that can be cropped: not a 3D or video embed, an arrow or a sprite sheet. */
export const croppable = (item) => !!item && !!item.url && !item.embed && item.kind !== 'arrow' && !item.frames

/** The look of a layer handle on the stage (the corner dots); speech balloons and text boxes use it too. */
export { handleCss }

// Object-list / selection id namespace so artwork ids never collide with text-box ids.
export const artObjId = (assetId) => `art_${assetId}`

/**
 * A fingerprint of everything that changes how these layers LOOK.
 *
 * Both editor surfaces re-seed the overlay only when this changes, so the 3s status poll can't
 * reset a drag in progress or restart every entrance while the teacher works. That makes the
 * fingerprint load-bearing: a rendered property missing from it is a setting that silently does
 * nothing until something else happens to change too. Blend was missing from both call sites,
 * which is why picking a blend mode looked frozen until you nudged the layer.
 *
 * Keep this in step with what _node() reads. The url is stripped of its cache-busting query so a
 * re-save of the same file doesn't count as a change.
 */
/**
 * Which layers are on the scene, in order — the part of a scene that needs a REBUILD when it
 * changes. Everything else (position, size, colour, blend, the animate settings) is a property of
 * a node that already exists and can be set on it in place.
 *
 * The split exists because rebuilding is visible. setLayers() tears every node down and builds it
 * again, and the caller then replays the entrance animations; doing that after each saved edit made
 * the whole scene flicker and the layers re-fly-in every time a teacher nudged a slider.
 */
/**
 * Every property syncProps can apply to a live node. Keep it in step with the switch in
 * setLayerProp — a key listed here that the switch does not handle updates the held item and
 * nothing on screen, which looks exactly like a save that did not take.
 */
const SYNCABLE = [
  'x', 'y', 'scale', 'height', 'width', 'rotation', 'opacity', 'blur', 'blend', 'edge', 'crop', 'mask_shape',
  'white_key', 'grayscale', 'tint', 'tint_opacity', 'flip_x', 'flip_y',
  ...SIT_KEYS, 'occlude', ...ARROW_KEYS, 'locked',
  // art-groups.js: the point the layer turns about, and the group it moves with.
  'pivot_x', 'pivot_y', 'group',
]

/**
 * The properties syncProps LOOKS at, syncable or not.
 *
 * Explicit rather than "every key on the payload", because the payload also carries metadata the
 * node never renders — `path`, `title` — and the normalised item does not hold those at all. A
 * blanket comparison found a difference on the first of them every time and fell back to a
 * rebuild, which would have left the flicker exactly where it was.
 *
 * Everything here that is NOT in SYNCABLE forces the rebuild: `depth` moves the parallax offset,
 * the anim_* values are read when entrances replay, and anchor/lng/lat change what the projector
 * does with the layer. None of them are a property setLayerProp can paint.
 */
const WATCHED = [
  ...SYNCABLE,
  'depth', 'anchor', 'lng', 'lat', 'arrow_style',
  'anim', 'anim_delay', 'anim_ease', 'anim_duration',
  'anim_out', 'anim_out_delay', 'anim_out_ease', 'anim_out_duration', 'anim_until',
]

/** 'painted' or 'straight'. Unset: a whole picture (cover) is painted, a cut-out is not. */
export function layerEdge(l) {
  if (l.edge === 'painted' || l.edge === 'straight') return l.edge
  return l.kind === 'cover' ? 'painted' : 'straight'
}

export function layersIdentity(layers) {
  return JSON.stringify((Array.isArray(layers) ? layers : []).map(l => [
    l.asset_id,
    String(l.url || (l.embed && l.embed.src) || '').split('?')[0],
    l.kind,
    l.embed ? l.embed.type : null,
  ]))
}

export function layersSignature(layers) {
  return JSON.stringify((Array.isArray(layers) ? layers : []).map(l => [
    l.asset_id,
    String(l.url || (l.embed && l.embed.src) || '').split('?')[0],
    l.x, l.y, l.scale, l.height, l.width, l.depth, l.rotation,
    l.blur, l.opacity, l.blend, l.edge, JSON.stringify(normalizeCrop(l.crop)), l.mask_shape === 'circle',
    l.white_key, l.grayscale, l.tint, l.tint_opacity,
    l.anim, l.anim_delay, l.anim_ease, l.anim_duration,
    l.anim_out, l.anim_out_delay, l.anim_out_ease, l.anim_out_duration, l.anim_until,
    l.kind,
    l.ambient, l.ambient_speed, l.ambient_amount,
    l.anchor, l.lng, l.lat, JSON.stringify(l.geo || null), l.flip_x, l.flip_y,
    l.waterline, l.reflection, l.contact_shadow, l.color_match, l.foam, l.speed, l.occlude,
    l.end_x, l.end_y, l.bend, l.shaft, l.head, l.arrow_style, !!l.locked,
    l.pivot_x, l.pivot_y, l.group,
    l.embed ? JSON.stringify(l.embed.opts || null) : null,
    l.frames ? JSON.stringify(l.frames) : null,
  ]))
}

/**
 * One layer, in the shape the overlay holds internally.
 *
 * SHARED WITH syncProps ON PURPOSE. The server payload and the held item are not the same shape:
 * the payload sends `anchor: null` where the item holds `'screen'`, `anim: null` where the item
 * holds `'none'`, and so on for a dozen fields. Diffing the raw payload against the item therefore
 * found a "change" in something unsyncable on EVERY scene load, so the in-place path fell straight
 * back to a rebuild and the flicker it was written to remove stayed exactly where it was. The unit
 * tests missed it because their fixtures were already in the normalised shape — the payload the
 * server actually sends never appeared in them.
 */
export function normalizeLayer(l) {
  return {
        asset_id: l.asset_id,
        url: l.url || null,
        embed: l.embed || null,   // { type:'sketchfab'|'video', src, title, ... } for iframe layers
        x: Number.isFinite(l.x) ? l.x : 50,
        y: Number.isFinite(l.y) ? l.y : 58,
        scale: Number.isFinite(l.scale) ? l.scale : 1,
        height: Number.isFinite(l.height) ? l.height : 40,
        // OPTIONAL. null means "no explicit width" — the node stays width:max-content and takes
        // its width from the image's own aspect, which is what every layer did before the
        // Dimensions row existed. Only a teacher who unlocks the aspect and types a width
        // gives a layer one, so nothing that already exists changes shape.
        width: Number.isFinite(l.width) ? l.width : null,
        depth: Number.isFinite(l.depth) ? l.depth : 1,   // parallax: higher = follows the camera more
        blur: Number.isFinite(l.blur) ? l.blur : 0,
        opacity: Number.isFinite(l.opacity) ? l.opacity : 1,
        // CSS mix-blend-mode. 'multiply' is what makes a scanned engraving or map sit ON the
        // scene by dropping its white paper, instead of floating in a white box.
        blend: l.blend || 'normal',
        // The painted paper edge (paper-edge.js): 'painted' or 'straight'. A whole picture (cover)
        // is painted unless the teacher says otherwise; a cut-out keeps its own outline.
        edge: layerEdge(l),
        // The sides cropped off (layer-crop.js) or null, and the Mask tab's shape: 'rect' or 'circle' (always round).
        crop: normalizeCrop(l.crop),
        mask_shape: l.mask_shape === 'circle' ? 'circle' : 'rect',
        // Colour treatment: knock the paper out, drain the colour, recolour the ink.
        white_key: Number.isFinite(l.white_key) ? l.white_key : 0,
        grayscale: !!l.grayscale,
        tint: l.tint || null,
        tint_opacity: Number.isFinite(l.tint_opacity) ? l.tint_opacity : 1,
        // Animate tab: how this layer arrives, after how long, on which curve.
        anim: l.anim || 'none',
        anim_delay: Number.isFinite(l.anim_delay) ? l.anim_delay : 0,
        anim_ease: l.anim_ease || 'enter',
        anim_duration: Number.isFinite(l.anim_duration) ? l.anim_duration : 600,
        // Build Out: how the layer leaves at the end of the scene.
        anim_out: l.anim_out || 'none',
        anim_out_delay: Number.isFinite(l.anim_out_delay) ? l.anim_out_delay : 0,
        anim_out_ease: l.anim_out_ease || 'exit',
        anim_out_duration: Number.isFinite(l.anim_out_duration) ? l.anim_out_duration : 600,
        // When it leaves the stage, scene seconds: the end of its timeline bar. null: the scene's end.
        anim_until: Number.isFinite(l.anim_until) ? l.anim_until : null,
        rotation: Number.isFinite(l.rotation) ? l.rotation : 0,   // degrees, clockwise
        // Mirroring. Absent means unflipped, so every layer authored before the Angle control
        // renders exactly as it did. NOT a rotation: a 180-degree turn and a horizontal flip look
        // the same on a symmetrical shape and completely different on a ship or a portrait.
        flip_x: !!l.flip_x,
        flip_y: !!l.flip_y,
        // Saved by the earlier image editor (removed 2026-11-04): the picture before its edit, and its state.
        original_url: l.original_url || null,
        edit_state: l.edit_state || null,
        kind: l.kind || 'figure',
        // 'map' pins the layer to lng/lat and lets the projector place it; 'screen' (default)
        // keeps it at its x/y on the stage.
        // Ambient motion (drift / breeze / bob / flutter); ambient.js reads and clamps these.
        ambient: l.ambient || 'none',
        ambient_speed: l.ambient_speed ?? null,
        ambient_amount: l.ambient_amount ?? null,
        // Blend into the scene (sit-in-scene.js): each 0..1, null = off.
        ...Object.fromEntries(SIT_KEYS.map(k => [k, Number.isFinite(l[k]) ? l[k] : null])),
        // Hidden where the backdrop is nearer (occlusion.js): 1 on, 0 off.
        occlude: l.occlude ? 1 : 0,
        // Locked on the canvas (the right-click menu's Lock): a press goes through to what is under it.
        locked: !!l.locked,
        // The point it turns about, 0..1 across its box (art-groups.js); null = its middle.
        pivot_x: Number.isFinite(l.pivot_x) ? l.pivot_x : null,
        pivot_y: Number.isFinite(l.pivot_y) ? l.pivot_y : null,
        // The group it moves with (shot.groups[], art-groups.js), or null. An arrow is drawn in stage units: never grouped.
        group: l.kind !== 'arrow' && typeof l.group === 'string' && l.group ? l.group : null,
        // A sprite sheet over the picture (layer-frames.js): {url, count, columns, play, fps} or null.
        frames: l.frames && typeof l.frames === 'object' ? l.frames : null,
        // How tall the drawn thing really is, for "fit to this spot" (null: a standing person).
        height_m: Number.isFinite(l.height_m) && l.height_m > 0 ? l.height_m : null,
        // An arrow is never pinned to a place: its two ends and its bend cannot all follow one point.
        anchor: l.anchor === 'map' && l.kind !== 'arrow' ? 'map' : 'screen',
        lng: Number.isFinite(l.lng) ? l.lng : null,
        lat: Number.isFinite(l.lat) ? l.lat : null,
        geo: isGeo(l) ? l.geo : null,
        // A line drawn with the pen (EditsDrawings): once pinned it follows the map exactly (so does every pinned picture now).
        // The editor's payload says so (`drawing`); the saved layer itself carries the strokes.
        drawing: l.drawing === true || (Array.isArray(l.strokes) && l.strokes.length > 0 && !!l.drawn),
        // A vector arrow (arrow-shape.js): its end and its shape. Every other kind ignores these.
        ...(l.kind === 'arrow' ? arrowParams(l) : {}),
        title: l.title || (l.embed && l.embed.title) || 'Icon',
  }
}

/**
 * The size factor for a picture pinned before pinning kept the map's view (`geo`): 1 at the scene's opening zoom, and
 * from there exactly the map's own, doubling per zoom step. It used to grow by sqrt 2 a step and stop at 0.4x / 2.5x,
 * so the picture slid over the places around its own as the map zoomed (Bart 12-01: "the stuck to map assets drift").
 * Bounded like geoZoomFactor only so a runaway zoom cannot make a node millions of px tall.
 */
export function pinZoomFactor(projector) {
  const z = projector?.zoom?.()
  const ref = projector?.refZoom?.()
  if (!Number.isFinite(z) || !Number.isFinite(ref)) return 1
  return Math.max(0.01, Math.min(100, 2 ** (z - ref)))
}

/** A drawing pinned to the map (EditsDrawings): `geo` is the map's zoom and the stage's px when it was drawn. */
export const isGeo = (l) => Number.isFinite(l?.geo?.zoom) && l.geo.px > 0 && l.geo.w > 0

/** Its size factor: exactly the map's own (doubles per zoom step, smaller on a bigger stage); `axis` 'x' for its width. */
export function geoZoomFactor(projector, item, stagePx, axis = 'y') {
  const z = projector?.zoom?.()
  if (!Number.isFinite(z) || !(stagePx > 0) || !isGeo(item)) return 1
  return Math.max(0.01, Math.min(100, 2 ** (z - item.geo.zoom) * (axis === 'x' ? item.geo.w : item.geo.px) / stagePx))
}

/** A stage position (%) off the stage pulled back in, far enough that the picture can be seen and grabbed. */
const onStage = (v) => (!Number.isFinite(v) ? 50 : v >= 0 && v <= 100 ? v : Math.max(10, Math.min(90, v)))

export class ArtworkOverlay {
  constructor(hostEl, { onChange = null, onGroupChange = null, readonly = false } = {}) {
    this.host = hostEl
    this.onChange = onChange
    // A group's own values after a canvas move, turn, size or pivot drag (art-groups.js): onGroupChange(id, values).
    this.onGroupChange = onGroupChange
    // The shot's groups (shot.groups[]), normalised, by id. Their layers carry `group: <id>`.
    this._groups = new Map()
    this._groupsSig = null
    this.readonly = readonly   // playback: render the layers but never let the viewer drag them
    this._layers = []
    this._selectedId = null
    this._entrances = []   // Animations in flight, so a scene change can stop them
    // Stacking order for the layer NODES: [normal, when stacked above the text overlay].
    // Deliberately not on the host — see setStackLevels.
    this._zNormal = 6
    this._zTop = 8
    // { project(lng,lat) → {x,y} host-%, unproject(x%,y%) → {lng,lat} } while a map is live
    // beneath this overlay. Null on a slideshow scene, where positions are stage-relative.
    this._projector = null
    // The scene's backdrop picture: what blend-into-scene samples its colours from.
    this._backdropUrl = null
    // Its depth map (occlusion.js), only while it belongs to that picture.
    this._depthUrl = null
    // A new stage shape moves the plate under the layers (cover fit): their masks are rebuilt,
    // once per resize, never per frame.
    if (typeof ResizeObserver === 'function') {
      this._occResize = new ResizeObserver(() => {
        cancelAnimationFrame(this._occRaf)
        this._occRaf = requestAnimationFrame(() => {
          for (const i of this._layers) if (i.occlude) this._occlude(i)
          // A vector arrow is drawn in stage units, so a new stage shape means a new drawing.
          for (const i of this._layers) if (i.kind === 'arrow') { this._paintArrow(i); this._placeArrowHandles(i) }
          // A group turns its layers in stage pixels: a new stage shape puts them again.
          for (const id of this._groups.keys()) this._placeGroup(id)
        })
      })
      this._occResize.observe(this.host)
    }
    this.host.style.pointerEvents = 'none'   // the host is transparent; only layer nodes catch events
    this._masks = new Map()   // url -> alpha mask, for telling a layer's paint from its empty pixels
    trackStage(this.host)   // stage size for ambient drift distances (ambient.js)
    // Deselect when something that isn't one of MY layers is selected (mutually-exclusive
    // selection across text, artwork and background — no re-dispatch, so no loop).
    window.addEventListener('scene-object-selected', (e) => {
      const id = e.detail?.id
      if (id && !this._layers.some(l => artObjId(l.asset_id) === id) && !this._groups.has(String(id).replace(/^grp_/, '')) && this._selectedId !== null) {
        this._selectedId = null
        this._applySelection()
      }
    })
  }

  /**
   * The backdrop the layers stand on (its url), for blend-into-scene's colours. Call before
   * setLayers; a change redraws the layers that blend.
   */
  setBackdrop(url, depth = null) {
    // A depth map belongs to one picture (config.backdrop_depth {src, url}): a teacher who swapped
    // the picture must not have the old one's depth hide their figures.
    const depthUrl = depth?.url && depth?.src && url && String(url).includes(depth.src) ? depth.url : null
    if (depthUrl !== this._depthUrl) {
      this._depthUrl = depthUrl
      for (const item of this._layers) if (item.occlude) this._occlude(item)
    }
    if ((url || null) === this._backdropUrl) return
    this._backdropUrl = url || null
    for (const item of this._layers) this._sitIn(item)
  }

  /**
   * The layer's box on the stage as fractions, centre x/y and size w/h, or null before its
   * picture has a size.
   */
  _stageRect(item, node = this._nodeEl(item)) {
    const hostW = this.host.clientWidth || 0
    if (!node || !hostW) return null
    const h = this._heightPct(item) / 100
    const w = (this._widthPct(item) ?? (node.offsetWidth / hostW) * 100) / 100
    const at = this._disp(item)
    return w > 0 && h > 0 ? { x: at.x / 100, y: at.y / 100, w, h } : null
  }

  /** Occlusion (occlusion.js): mask the layer where the backdrop is drawn in front of it. */
  _occlude(item, node = this._nodeEl(item)) {
    if (!node) return
    if (!item.occlude || !this._depthUrl) { clearOcclusion(node); return }
    const img = node.querySelector('img')
    const decoded = !img || (img.complete && img.naturalWidth)
      ? Promise.resolve()
      : new Promise(resolve => { img.addEventListener('load', resolve, { once: true }); img.addEventListener('error', resolve, { once: true }) })
    Promise.all([loadDepth(this._depthUrl), decoded]).then(([depth]) => {
      if (this._nodeEl(item) !== node || !node.isConnected || node === this._dragNode) return
      const rect = this._stageRect(item, node)
      if (rect) applyOcclusion(node, item, rect, (this.host.clientWidth || 1) / (this.host.clientHeight || 1), depth)
    })
  }

  /**
   * "Fit to this spot": the `height` this layer should have where its feet are now, from the
   * backdrop's horizon (occlusion.js fitHeight), in the layer's own stored units (% of the stage
   * before its scale), and the `y` that keeps its feet where they are (a layer is centre-anchored).
   * Null when the backdrop has no depth map or the feet are above the horizon.
   */
  async fitHeight(assetId) {
    const item = this._layers.find(l => String(l.asset_id) === String(assetId))
    const depth = item ? await loadDepth(this._depthUrl) : null
    if (!item || !depth) return null
    const share = this._fitShare(item, depth)
    if (share === null) return null
    const feet = item.y + this._heightPct(item) / 2
    const r2 = (n) => Math.round(n * 100) / 100
    return { height: r2(share * 100 / (item.scale || 1)), y: r2(feet - share * 100 / 2) }
  }

  /** The on-screen height (share of the stage) that fits the layer's feet row, or null. */
  _fitShare(item, depth) {
    const foot = (item.y + this._heightPct(item) / 2 - this._heightPct(item) * (Number(item.waterline) || 0)) / 100
    const aspect = (this.host.clientWidth || 1) / (this.host.clientHeight || 1)
    return fitHeight(depth?.ground, foot, aspect, depth?.aspect, item.height_m ?? OCC.personM)
  }

  /**
   * While a layer is dragged in the editor: a dashed outline, feet on the layer's feet, as tall as
   * the layer should be there (the "Fit to this spot" height). Removed on release.
   */
  _fitGhost(item, node) {
    if (this.readonly || !this._depthUrl) return
    loadDepth(this._depthUrl).then((depth) => {
      if (this._dragNode !== node) return
      const share = this._fitShare(item, depth)
      let ghost = this.host.querySelector(':scope > [data-fit-ghost]')
      if (share === null) { ghost?.remove(); return }
      if (!ghost) {
        ghost = document.createElement('div')
        ghost.dataset.fitGhost = ''
        ghost.setAttribute('aria-hidden', 'true')
        ghost.style.cssText = `position:absolute; pointer-events:none; z-index:${this._zTop + 1};
          outline:1px dashed var(--color-primary, #f59e0b); outline-offset:0; transform:translateX(-50%);`
        this.host.appendChild(ghost)
      }
      const h = this._heightPct(item)
      const foot = item.y + h / 2
      ghost.style.left = `${item.x}%`
      ghost.style.top = `${foot - share * 100}%`
      ghost.style.height = `${share * 100}%`
      ghost.style.width = `${node.offsetWidth * (share * 100 / h)}px`   // the layer's own shape
    })
  }

  setLayers(layers) {
    this._layers = (Array.isArray(layers) ? layers : [])
      // A layer is renderable if it has an image url OR an iframe embed (3D / video).
      .filter(l => l && (l.url || l.embed || l.kind === 'arrow') && (l.asset_id != null))
      .map(normalizeLayer)
    this._projectPinned()
    this._keepRest()
    this._render()
  }

  /** Each figure's saved spot, before the timeline or a map pan moves it: what shiftPx() counts from. */
  _keepRest() {
    for (const l of this._layers) l._rest = [l.x, l.y]
  }

  /**
   * How far a figure stands from its saved spot now, px of the stage: the timeline moves it, a pinned one moves with the
   * map. The balloon it speaks moves the same way (Bart 11-16: a balloon stayed put while its speaker walked away).
   */
  shiftPx(assetId) {
    const item = this._layers.find(l => String(l.asset_id) === String(assetId))
    if (!item?._rest) return null
    return [((item.x - item._rest[0]) / 100) * (this.host.clientWidth || 0), ((item.y - item._rest[1]) / 100) * (this.host.clientHeight || 0)]
  }

  /**
   * Wire (or clear, with null) the map projector used by map-anchored layers. Same contract as
   * TextOverlayLayer.setProjector, and fed by the same mapTextProjector() — one map, one way of
   * turning a place into a position, whether it carries a label or an icon.
   */
  setProjector(projector) {
    this._projector = projector || null
    this._projectPinned()
    this._keepRest()
    this._render()
  }

  /** Is a map live under this overlay? Only then can a layer be pinned to a place. */
  canPin() {
    return !!this._projector
  }

  /** Is this layer currently pinned to a lng/lat? */
  isPinned(assetId) {
    const item = this._layers.find((l) => String(l.asset_id) === String(assetId))
    return !!item && item.anchor === 'map'
  }

  /**
   * Pin a layer to the place it is currently sitting over, or release it back to the stage.
   * Mirrors TextOverlayLayer.togglePin so pinning means the same thing for every object.
   *
   * @returns {boolean} the anchor state after the toggle (true = pinned to the map)
   */
  togglePin(assetId) {
    const item = this._layers.find((l) => String(l.asset_id) === String(assetId))
    if (!item || !this._projector) return false

    // A drawing that scales with the map keeps the size it has on screen now, pinned or not.
    const geo = isGeo(item)
    if (item.anchor === 'map') {
      if (geo) item.scale *= this._mapFactor(item)
      item.anchor = 'screen'
      item.lng = null
      item.lat = null
      // Pinned to a place the map is not showing, the layer sits off the stage, and letting go of
      // the pin would leave it there: unpinned, and still nowhere to be seen. Bring it into view.
      const x = onStage(item.x)
      const y = onStage(item.y)
      if (x !== item.x || y !== item.y) {
        item.x = x
        item.y = y
        const el = this.host.querySelector(`[data-layer-id="${artObjId(item.asset_id)}"]`)
        if (el) {
          this._place(el, item)
          this._syncChrome(item)
        }
      }
    } else {
      const ll = this._projector.unproject(item.x, item.y)
      if (!ll) return false
      item.anchor = 'map'
      item.lng = ll.lng
      item.lat = ll.lat
      if (geo) item.scale /= this._mapFactor(item)
      // Pinned by hand, a picture or drawing gets the map's view now: it keeps its size this moment and grows and
      // shrinks exactly with the map from here on, so it covers the same place at every zoom (Bart 12-01).
      else item.geo = this._viewGeo(this._projector.zoom?.())
    }
    this._emit(item)
    return item.anchor === 'map'
  }

  /** The map's zoom and this stage's size in px: what a drawing's `geo` holds. Null when unknown. */
  _viewGeo(zoom) {
    const r = this.host.getBoundingClientRect()
    if (!Number.isFinite(zoom) || !(r.height > 0) || !(r.width > 0)) return null
    return { zoom: Math.round(zoom * 10000) / 10000, px: Math.round(r.height * 10) / 10, w: Math.round(r.width * 10) / 10 }
  }

  /**
   * Pinned drawings saved without `geo` (pinned by hand before it was kept) grew by sqrt 2 a step, so a route traced
   * over the map slid off it as soon as the camera zoomed (Bart 11-26: "when I play it drifts"). Give each the view it
   * shows at the scene's opening zoom, where it looks exactly as before, and save it. Editor only.
   * @returns {number} how many layers were given one
   */
  adoptDrawingGeo() {
    if (this.readonly || !this._projector) return 0
    // No opening zoom (a voyage's projector): such a picture never grew with the map, so it looks right at today's zoom.
    const ref = this._projector.refZoom?.()
    const zoom = Number.isFinite(ref) ? ref : this._projector.zoom?.()
    let n = 0
    for (const item of this._layers) {
      if (item.anchor !== 'map' || !item.drawing || item.geo) continue
      const geo = this._viewGeo(zoom)
      if (!geo) continue
      item.geo = geo
      this._emit(item)
      n++
    }
    if (n) this.refreshPositions()
    return n
  }

  /**
   * The stage the scene's keys were set in ({w, h} px, timeline.box), or null. A picture pinned to the map and moved by
   * its x/y keys is keyed in % of that stage; a bigger stage shows more map at the same zoom, so the player scales the
   * key about the centre by box/stage and the picture travels over the same places (Bart 11-30, the Hormuz stalls).
   */
  setKeyBox(box) {
    this._keyBox = box?.w > 0 && box?.h > 0 ? box : null
  }

  /** A keyed x or y of a pinned picture, in this stage's %: the same place on the map as in the stage it was keyed in. */
  _keyedOnMap(key, value) {
    const box = this._keyBox
    const r = box && this.readonly && this._projector ? this.host.getBoundingClientRect() : null
    const live = key === 'x' ? r?.width : r?.height
    if (!(live > 0)) return value
    return 50 + (value - 50) * (key === 'x' ? box.w : box.h) / live
  }

  /** Reposition map-anchored layers — call on every map move/zoom. */
  refreshPositions() {
    if (!this._projector) return
    for (const item of this._layers) {
      // A keyed one keeps the place its keys give it, and still grows with the map.
      if (item.anchor !== 'map' || (!item._keyedXY && !this._projectPinnedItem(item))) continue
      const el = this.host.querySelector(`[data-layer-id="${artObjId(item.asset_id)}"]`)
      if (el && el !== this._dragNode) {
        this._place(el, item)
        // It grows with the map too (_mapFactor); only its size, never `max-content` (see the scale case).
        el.style.height = `${this._heightPct(item)}%`
        const w = this._widthPct(item)
        if (w !== null) el.style.width = `${w}%`
        this._syncChrome(item)
      }
    }
  }


  /** Bring every pinned layer's x/y up to date with the live map, before the next paint. */
  _projectPinned() {
    for (const item of this._layers) this._projectPinnedItem(item)
  }

  /** @returns {boolean} whether this layer is pinned AND the projector could place it */
  _projectPinnedItem(item) {
    if (item.anchor !== 'map' || !this._projector) return false
    if (!Number.isFinite(item.lng) || !Number.isFinite(item.lat)) return false
    const pos = this._projector.project(item.lng, item.lat)
    if (!pos) return false
    item.x = pos.x
    item.y = pos.y

    return true
  }

  // Base node transform: centre-anchored translate only (+ optional parallax offset).
  // The layer's *scale* is applied to the node HEIGHT, not here — so the node's border-box
  // equals the on-screen image box and the selection ring never scales with it.
  _transform(item, dx = 0, dy = 0) {
    // An arrow is drawn in stage units across the whole stage: it has no box to centre, so no
    // centring translate, parallax drift or turn applies to it.
    if (item.kind === 'arrow') return 'none'
    // Rotation AFTER the centring translate, so the layer turns about its own pivot (its middle unless the teacher
    // moved it) rather than swinging around the stage origin. The mirror comes after the rotation, so a flipped
    // layer mirrors about its own axes rather than about the stage's: flip then turn puts a mirrored ship on the
    // wrong heading. A grouped layer turns with its group as well (art-groups.js).
    return layerTransform(item, this._disp(item).rotation, dx, dy)
  }

  // ── Groups (art-groups.js): a parent transform over their layers, like a Babylon TransformNode ──

  /** The group a layer moves with, or null. */
  _groupOf(item) {
    return item?.group ? this._groups.get(String(item.group)) ?? null : null
  }

  /** A layer as it is shown: its own values carried by its group (its middle, size, turn and fade on screen). */
  _disp(item) {
    const g = item?.kind === 'arrow' ? null : this._groupOf(item)
    if (!g) return { x: item.x, y: item.y, scale: item.scale, rotation: item.rotation || 0, opacity: item.opacity }
    return composeMember(item, g, this.host.clientWidth, this.host.clientHeight)
  }

  /** Put a node's middle where its layer is shown. */
  _place(node, item) {
    const at = this._disp(item)
    node.style.left = `${at.x}%`
    node.style.top = `${at.y}%`
  }

  /** The fade on the picture (never the node: the selection ring stays crisp), its group's included. */
  _applyOpacity(node, item) {
    const target = node?.querySelector('img') || node?.querySelector('iframe')
    if (!target) return
    const g = this._groupOf(item)
    const o = Math.max(0.05, item.opacity) * (g ? g.opacity : 1)
    target.style.opacity = o < 1 ? String(o) : ''
  }

  /**
   * The shot's groups (shot.groups[]). Call with the layers; the same groups again change nothing, so a poll that
   * re-seeds them never undoes a timeline scrub.
   */
  setGroups(groups) {
    const list = (Array.isArray(groups) ? groups : []).filter(g => g && g.id)
    const sig = JSON.stringify(list)
    if (sig === this._groupsSig) return
    this._groupsSig = sig
    const before = [...this._groups.keys()]
    this._groups = new Map(list.map(g => [String(g.id), normalizeGroup(g)]))
    this._syncGroupChromes()
    for (const id of new Set([...before, ...this._groups.keys()])) this._placeGroup(id)
    if (String(this._selectedId ?? '').startsWith('grp_') && !this._groups.has(this._selectedId.slice(4))) this._selectedId = null
    this._applySelection()
  }

  /** The groups and their layers, for the object list and the timeline: `[{id, name, members: [assetId]}]`. */
  groups() {
    return [...this._groups.values()].map(g => ({
      id: g.id,
      name: g.name,
      members: this._layers.filter(l => l.group === g.id).map(l => l.asset_id),
    })).filter(g => g.members.length)
  }

  /** One of a group's values (its panel and the timeline read it), or null. */
  groupValue(id, key) {
    const g = this._groups.get(String(id))
    if (!g) return null
    if (key === 'name') return g.name
    return Number.isFinite(g[key]) ? g[key] : null
  }

  /** A group's whole value set, e.g. to send with Ungroup. */
  groupData(id) {
    const g = this._groups.get(String(id))
    return g ? { ...g } : null
  }

  /** Set one of a group's values live (its panel, the timeline), nothing saved. */
  setGroupProp(id, key, value) {
    const g = this._groups.get(String(id))
    if (!g) return
    if (key === 'name') { g.name = String(value ?? ''); return }
    if (![...GROUP_FIELDS, 'pivot_x', 'pivot_y'].includes(key) || !Number.isFinite(Number(value))) return
    g[key] = key === 'scale' ? Math.max(0.05, Number(value)) : key === 'opacity' ? Math.min(1, Math.max(0, Number(value))) : Number(value)
    this._placeGroup(g.id)
  }

  /** Every layer of a group shown again where the group puts it, and its box. */
  _placeGroup(id) {
    for (const item of this._layers) {
      if (item.group !== id) continue
      const node = this._nodeEl(item)
      if (!node) continue
      this._place(node, item)
      node.style.height = `${this._heightPct(item)}%`
      const w = this._widthPct(item)
      if (w !== null) node.style.width = `${w}%`
      if (node !== this._dragNode) node.style.transform = this._transform(item)
      this._applyOpacity(node, item)
      this._syncChrome(item)
    }
    this._syncGroupChrome(id)
  }

  /** The values a group saves and the timeline keys, rounded. */
  _groupValues(g) {
    const r = (n, d) => Math.round(n * d) / d
    return { x: r(g.x, 100), y: r(g.y, 100), scale: r(g.scale, 1000), rotation: r(((g.rotation + 540) % 360) - 180, 10), pivot_x: r(g.pivot_x, 100), pivot_y: r(g.pivot_y, 100) }
  }

  /** The end of a group drag, turn, size or pivot move: saved, and keyed when the timeline animates it. */
  _emitGroup(g) {
    const values = this._groupValues(g)
    this.onGroupChange?.(g.id, values)
    window.dispatchEvent(new CustomEvent('scene-object-edited', {
      detail: { target: `grp:${g.id}`, values: { x: g.x, y: g.y, scale: g.scale, rotation: g.rotation } },
    }))
  }

  /** The group's box on the stage: around everything its layers show, in px of the host. */
  _groupBox(id) {
    const host = this.host.getBoundingClientRect()
    let l = Infinity, t = Infinity, r = -Infinity, b = -Infinity
    for (const item of this._layers) {
      if (item.group !== id) continue
      const node = this._nodeEl(item)
      if (!node || node.style.visibility === 'hidden') continue
      const rc = node.getBoundingClientRect()
      if (!rc.width && !rc.height) continue
      l = Math.min(l, rc.left - host.left); t = Math.min(t, rc.top - host.top)
      r = Math.max(r, rc.right - host.left); b = Math.max(b, rc.bottom - host.top)
    }
    return Number.isFinite(l) ? { l, t, w: r - l, h: b - t, hostW: host.width || 1, hostH: host.height || 1 } : null
  }

  _groupChromeEl(id) {
    return [...this.host.querySelectorAll(':scope > [data-group-chrome]')].find(el => el.dataset.groupChrome === `grp_${id}`) ?? null
  }

  /** One box per group, editor only: made or taken away to match the groups there are. */
  _syncGroupChromes() {
    if (this.readonly) return
    for (const el of this.host.querySelectorAll(':scope > [data-group-chrome]')) {
      if (!this._groups.has(el.dataset.groupChrome.slice(4))) { el._pivot?.remove(); el.remove() }
    }
    for (const g of this._groups.values()) {
      if (!this._groupChromeEl(g.id)) this.host.appendChild(this._groupChrome(g.id))
    }
  }

  /**
   * A group's box on the canvas: a dashed frame round its layers, its pivot (drag it to move the point it turns and
   * grows about), a grip to turn it and a corner to size it. Moving it is a press on any of its layers.
   */
  _groupChrome(id) {
    const chrome = document.createElement('div')
    chrome.dataset.groupChrome = `grp_${id}`
    chrome.style.cssText = `position:absolute; display:none; pointer-events:none; box-sizing:border-box;
      outline:1px dashed #38bdf8; outline-offset:2px; z-index:${this._zTop + 1};`
    const stem = document.createElement('div')
    stem.style.cssText = 'position:absolute; left:calc(50% - 1px); top:-22px; width:2px; height:18px; background:#38bdf8; pointer-events:none;'
    const spin = document.createElement('div')
    spin.dataset.groupRotate = '1'
    spin.setAttribute('data-tooltip', t('Drag to rotate · hold Shift for 15°'))
    spin.style.cssText = `position:absolute; left:calc(50% - 6px); top:-34px; width:12px; height:12px;
      border-radius:50%; background:#fff; border:1px solid rgba(15,23,42,0.55); cursor:grab;
      box-shadow:0 1px 3px rgba(0,0,0,0.4); touch-action:none; pointer-events:auto;`
    const size = document.createElement('div')
    size.dataset.groupScale = '1'
    size.setAttribute('data-tooltip', t('Drag to resize'))
    size.style.cssText = handleCss('bottom:-5px; right:-5px;', 'nwse-resize')
    chrome.append(stem, spin, size)
    const pivot = this._pivotDot()
    pivot.dataset.groupPivot = '1'
    // The pivot stands on the stage, not in the box: it is placed in host px by _syncGroupChrome.
    this.host.appendChild(pivot)
    chrome._pivot = pivot
    this._wireGroupRotate(id, spin)
    this._wireGroupScale(id, size)
    this._wirePivotDrag(pivot, { group: id })
    return chrome
  }

  /** The pivot point: a ring with a cross, grabbed to move it. */
  _pivotDot() {
    const dot = document.createElement('div')
    dot.setAttribute('data-tooltip', t('Drag to move the pivot point'))
    dot.setAttribute('aria-label', t('Pivot point'))
    dot.style.cssText = `position:absolute; width:14px; height:14px; margin:-7px 0 0 -7px; display:none; box-sizing:border-box;
      border-radius:50%; border:2px solid #38bdf8; background:rgba(15,23,42,0.35); cursor:move; touch-action:none;
      pointer-events:auto; z-index:${this._zTop + 2};
      background-image:linear-gradient(#38bdf8,#38bdf8),linear-gradient(#38bdf8,#38bdf8);
      background-size:2px 8px, 8px 2px; background-position:center; background-repeat:no-repeat;`
    return dot
  }

  _syncGroupChrome(id) {
    const chrome = this._groupChromeEl(id)
    if (!chrome) return
    const g = this._groups.get(String(id))
    const box = g && this._groupBox(id)
    const shown = this._selectedId === `grp_${id}` && !!box
    chrome.style.display = shown ? 'block' : 'none'
    if (chrome._pivot) chrome._pivot.style.display = shown ? 'block' : 'none'
    if (!shown) return
    chrome.style.left = `${box.l}px`
    chrome.style.top = `${box.t}px`
    chrome.style.width = `${box.w}px`
    chrome.style.height = `${box.h}px`
    const [px, py] = groupPivotAt(g)
    chrome._pivot.style.left = `${px}%`
    chrome._pivot.style.top = `${py}%`
  }

  /** Where a group's pivot is on the page (client px). */
  _groupPivotClient(g) {
    const r = this.host.getBoundingClientRect()
    const [px, py] = groupPivotAt(g)
    return [r.left + (px / 100) * r.width, r.top + (py / 100) * r.height]
  }

  /** Press on a grouped layer: the whole group moves (Figma, Photoshop's auto-select group). */
  _dragGroup(g, e, node) {
    this.select(`grp_${g.id}`)
    const startX = e.clientX, startY = e.clientY
    const rect = this.host.getBoundingClientRect()
    const origin = { x: g.x, y: g.y }
    let dragging = false
    const onMove = (ev) => {
      const dx = ev.clientX - startX, dy = ev.clientY - startY
      if (!dragging && Math.hypot(dx, dy) < DRAG_THRESHOLD_PX) return
      if (!dragging) {
        dragging = true
        node.style.cursor = 'grabbing'
        try { node.setPointerCapture?.(ev.pointerId) } catch (_) { /* synthetic pointers */ }
      }
      g.x = origin.x + (dx / (rect.width || 1)) * 100
      g.y = origin.y + (dy / (rect.height || 1)) * 100
      this._placeGroup(g.id)
    }
    const onUp = () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      node.style.cursor = 'grab'
      if (dragging) this._emitGroup(g)
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
  }

  _wireGroupRotate(id, handle) {
    handle.addEventListener('pointerdown', (e) => {
      e.stopPropagation()
      e.preventDefault()
      const g = this._groups.get(String(id))
      if (!g) return
      const [cx, cy] = this._groupPivotClient(g)
      const angleAt = (ev) => Math.atan2(ev.clientY - cy, ev.clientX - cx) * 180 / Math.PI
      const grabbed = angleAt(e) - g.rotation
      const onMove = (ev) => {
        let deg = angleAt(ev) - grabbed
        if (ev.shiftKey) deg = Math.round(deg / 15) * 15
        g.rotation = Math.round((((deg + 540) % 360) - 180) * 10) / 10
        this._placeGroup(g.id)
      }
      const onUp = () => {
        window.removeEventListener('pointermove', onMove)
        window.removeEventListener('pointerup', onUp)
        this._emitGroup(g)
      }
      window.addEventListener('pointermove', onMove)
      window.addEventListener('pointerup', onUp)
      try { handle.setPointerCapture(e.pointerId) } catch (_) { /* synthetic pointers */ }
    })
  }

  /** The corner: the group grows or shrinks about its pivot, as far as the pointer is from it. */
  _wireGroupScale(id, handle) {
    handle.addEventListener('pointerdown', (e) => {
      e.stopPropagation()
      e.preventDefault()
      const g = this._groups.get(String(id))
      if (!g) return
      const [cx, cy] = this._groupPivotClient(g)
      const start = Math.hypot(e.clientX - cx, e.clientY - cy) || 1
      const startScale = g.scale
      const onMove = (ev) => {
        const span = Math.hypot(ev.clientX - cx, ev.clientY - cy)
        g.scale = Math.min(MAX_SCALE, Math.max(0.1, startScale * (span / start)))
        this._placeGroup(g.id)
      }
      const onUp = () => {
        window.removeEventListener('pointermove', onMove)
        window.removeEventListener('pointerup', onUp)
        this._emitGroup(g)
      }
      window.addEventListener('pointermove', onMove)
      window.addEventListener('pointerup', onUp)
      try { handle.setPointerCapture(e.pointerId) } catch (_) { /* synthetic pointers */ }
    })
  }

  /**
   * Drag a pivot point: a group's (the point it turns and grows about) or a layer's (the point it turns about). The
   * pictures never move: the place is put right for the new pivot at once (art-groups.js moveGroupPivot / moveLayerPivot).
   */
  _wirePivotDrag(dot, { group = null, item = null }) {
    dot.addEventListener('pointerdown', (e) => {
      e.stopPropagation()
      e.preventDefault()
      if (item?.locked) return
      const host = this.host.getBoundingClientRect()
      const W = host.width || 1
      const H = host.height || 1
      const onMove = (ev) => {
        const qx = ev.clientX - host.left
        const qy = ev.clientY - host.top
        if (group) {
          const g = this._groups.get(String(group))
          if (!g) return
          Object.assign(g, moveGroupPivot(g, (qx / W) * 100, (qy / H) * 100, W, H))
          this._placeGroup(g.id)
          return
        }
        const node = this._nodeEl(item)
        if (!node) return
        const at = this._disp(item)
        const next = moveLayerPivot({ cx: (at.x / 100) * W, cy: (at.y / 100) * H, bw: node.offsetWidth, bh: node.offsetHeight, rotation: at.rotation, pivot: layerPivot(item) }, qx, qy)
        const own = releaseMember({ x: (next.cx / W) * 100, y: (next.cy / H) * 100 }, this._groupOf(item), W, H)
        item.pivot_x = Math.round(Math.min(2, Math.max(-1, next.pivot_x)) * 1000) / 1000
        item.pivot_y = Math.round(Math.min(2, Math.max(-1, next.pivot_y)) * 1000) / 1000
        item.x = own.x
        item.y = own.y
        this._place(node, item)
        node.style.transform = this._transform(item)
        this._syncChrome(item)
      }
      const onUp = () => {
        window.removeEventListener('pointermove', onMove)
        window.removeEventListener('pointerup', onUp)
        if (group) { const g = this._groups.get(String(group)); if (g) this._emitGroup(g) } else this._emit(item)
      }
      window.addEventListener('pointermove', onMove)
      window.addEventListener('pointerup', onUp)
      try { dot.setPointerCapture(e.pointerId) } catch (_) { /* synthetic pointers */ }
    })
  }

  /** Move a group's pivot to a point of the stage (%), its layers staying put; saved like a canvas drag. */
  moveGroupPivotTo(id, qx, qy) {
    const g = this._groups.get(String(id))
    if (!g) return
    Object.assign(g, moveGroupPivot(g, qx, qy, this.host.clientWidth, this.host.clientHeight))
    this._placeGroup(g.id)
    this._emitGroup(g)
  }

  /**
   * Put a layer's pivot on a point of its box (the panel's nine presets: corners, edges, middle), the picture staying
   * where it is. Returns the values to save (`pivot_x`, `pivot_y`, `x`, `y`), or null.
   */
  setPivotPreset(assetId, px, py) {
    const item = this._layers.find(l => String(l.asset_id) === String(assetId))
    const node = item && this._nodeEl(item)
    if (!item || !node) return null
    const W = this.host.clientWidth || 1
    const H = this.host.clientHeight || 1
    const at = this._disp(item)
    const box = { cx: (at.x / 100) * W, cy: (at.y / 100) * H, bw: node.offsetWidth, bh: node.offsetHeight, rotation: at.rotation, pivot: layerPivot(item) }
    // where the box point (px, py) stands on screen now, turned about the old pivot
    const o = [(px - 0.5) * box.bw, (py - 0.5) * box.bh]
    const po = [(box.pivot[0] - 0.5) * box.bw, (box.pivot[1] - 0.5) * box.bh]
    const a = at.rotation * Math.PI / 180
    const v = [o[0] - po[0], o[1] - po[1]]
    const sx = box.cx + po[0] + v[0] * Math.cos(a) - v[1] * Math.sin(a)
    const sy = box.cy + po[1] + v[0] * Math.sin(a) + v[1] * Math.cos(a)
    const next = moveLayerPivot(box, sx, sy)
    const own = releaseMember({ x: (next.cx / W) * 100, y: (next.cy / H) * 100 }, this._groupOf(item), W, H)
    item.pivot_x = px
    item.pivot_y = py
    item.x = own.x
    item.y = own.y
    this._place(node, item)
    node.style.transform = this._transform(item)
    this._syncChrome(item)
    return { pivot_x: px, pivot_y: py, x: Math.round(own.x * 100) / 100, y: Math.round(own.y * 100) / 100 }
  }

  // On-screen height of the node = base height × user scale (× the map's zoom, when pinned), as a % of the stage.
  _heightPct(item) {
    return item.height * this._disp(item).scale * this._mapFactor(item) * this._cropF(item).fy
  }

  /** The share of the picture left after its crop (layer-crop.js): the box is that part of the whole picture. */
  _cropF(item) {
    return croppable(item) ? cropFactors(item.crop) : { fx: 1, fy: 1 }
  }

  // On-screen width, or null when the layer has none of its own.
  _widthPct(item) {
    return Number.isFinite(item.width) ? item.width * this._disp(item).scale * this._mapFactor(item, 'x') * this._cropF(item).fx : null
  }

  /**
   * A picture pinned to a place grows and shrinks exactly with the map, so it keeps covering the same place
   * (Bart 12-01, replacing the sqrt-2 rule of 11-24 that let pinned pictures drift). With `geo` the size is
   * relative to the view it was pinned in; without it, to the scene's opening frame (pinZoomFactor).
   */
  _mapFactor(item, axis = 'y') {
    if (item?.anchor !== 'map') return 1
    if (isGeo(item)) {
      const r = this.host.getBoundingClientRect()
      return geoZoomFactor(this._projector, item, axis === 'x' ? r.width : r.height, axis)
    }
    return pinZoomFactor(this._projector)
  }

  /**
   * The node's width declaration.
   *
   * `max-content` is the long-standing behaviour: the node hugs the image, so its border-box IS
   * the picture and the selection ring lands exactly on it. An explicit width has to keep that
   * property, so the image is told to fill the node rather than being left to its own aspect —
   * otherwise the ring and the drag handles would sit around a box the picture no longer fills.
   */
  _widthCss(item) {
    const w = this._widthPct(item)
    return w === null ? 'width:max-content;' : `width:${w}%;`
  }

  /**
   * Apply changed PROPERTIES to the nodes already on screen, without rebuilding any of them.
   *
   * The counterpart to layersIdentity: when the same layers are present and only their values
   * moved, every change is something setLayerProp already knows how to apply to a live node. That
   * keeps the canvas steady — no teardown, no re-entrance, no dropped selection or in-flight drag.
   *
   * Returns false when it cannot do the job (a layer it does not hold), so the caller can fall back
   * to a full setLayers rather than silently showing stale values.
   */
  syncProps(layers) {
    const incoming = Array.isArray(layers) ? layers : []
    const plan = []

    // Work out the whole plan BEFORE touching anything. A partial application followed by a
    // rebuild would paint two different states in consecutive frames, which is the flicker this
    // exists to remove.
    for (const raw of incoming) {
      const item = this._layers.find(l => String(l.asset_id) === String(raw.asset_id))
      if (!item) return false            // a layer we do not hold — the caller must rebuild

      // Compare like with like. The payload and the held item are different shapes, and diffing
      // them raw finds a phantom change in something unsyncable every single time.
      const next = normalizeLayer(raw)

      for (const key of WATCHED) {
        // After normalizeLayer there is no "absent": a layer with no explicit width normalises to
        // width null, which is exactly what the server means by it, so the two agree.
        if (next[key] === undefined) continue
        if (item[key] === next[key]) continue
        if (key === 'crop' && sameCrop(item.crop, next.crop)) continue
        // A pinned picture's place is its lng/lat; its stage x/y is only where that projected to at the last save.
        // Putting the saved x/y back would pull it off the place a teacher just typed (Bart 12-01).
        if ((key === 'x' || key === 'y') && item.anchor === 'map' && next.anchor === 'map' && !item._keyedXY) continue
        // Anything setLayerProp cannot paint — `depth`, the animate settings, the anchor — has to
        // go the long way. Applying it here would update the held item and nothing on screen,
        // which reads exactly like a save that did not take.
        if (!SYNCABLE.includes(key)) return false
        plan.push([item.asset_id, key, next[key]])
      }
    }

    plan.forEach(([id, key, value]) => this.setLayerProp(id, key, value))
    return true
  }

  /**
   * The layer's box shape, as the ratio of its width-percentage to its height-percentage.
   *
   * The Dimensions row needs a width for a layer that has never had one — the overwhelming
   * majority, since a width only becomes explicit once someone releases the aspect lock. The row
   * multiplies this by the layer's STORED height to get one, which keeps both sides of the pair in
   * the same units and derived from the same source.
   *
   * A RATIO, NOT TWO PERCENTAGES, and that is the whole point. Returning absolute percentages
   * meant measuring the node's height against this.host — but a node's percentage height resolves
   * against its offset parent, which here is a plane wrapper shorter than the host. A layer stored
   * at height 40 measured as 71.8, the row captured 18.08 : 40 as its proportion, and halving the
   * width took the height to 35.9 instead of 20. Every individual number looked plausible. Dividing
   * the two percentages cancels whatever box they were measured against, so the shape is right
   * however the stage is nested.
   *
   * Returns null while there is nothing to measure — an image that has not decoded reports 0, and
   * seeding the row from that would let the first keystroke write a zero-width layer.
   */
  measure(assetId) {
    const item = this._layers.find(l => String(l.asset_id) === String(assetId))
    const node = item && this._nodeEl(item)
    if (!item || !node) return null

    const hostW = this.host?.clientWidth || 0
    const hostH = this.host?.clientHeight || 0
    const w = node.offsetWidth
    const h = node.offsetHeight
    if (!hostW || !hostH || !w || !h) return null

    // (w / hostW) / (h / hostH) — the box's width-% to height-% ratio in stage units.
    // The WHOLE picture's shape: height and width are stored for the whole picture, the box is its cropped part.
    const { fx, fy } = this._cropF(item)
    return { ratio: (w * hostH * fy) / (h * hostW * fx) }
  }

  /**
   * Set one property on one layer and repaint it, without a server round-trip.
   *
   * The Format panel saves on `change`, which for a colour picker means "when the picker closes"
   * and for a slider means "on release" — so dragging a hue or a slider showed nothing until the
   * teacher let go. This is the live half: the canvas follows the drag, and `change` still
   * persists the final value. Nothing is saved here, so an abandoned drag leaves no trace.
   *
   * Deliberately NOT a re-render: that would rebuild the nodes and drop the selection, the chrome
   * and any drag in progress.
   */
  setLayerProp(assetId, key, value) {
    const item = this._layers.find(l => String(l.asset_id) === String(assetId))
    const node = item && this._nodeEl(item)
    if (!item || !node) return
    // A pinned picture the timeline moves: its keys say where it goes, a map move no longer puts it back on its pin.
    if ((key === 'x' || key === 'y') && item.anchor === 'map') {
      item._keyedXY = true
      value = this._keyedOnMap(key, Number(value))
    }

    const NUMERIC = ['x', 'y', 'lng', 'lat', 'scale', 'height', 'width', 'opacity', 'blur', 'white_key', 'depth', 'rotation', 'tint_opacity', 'occlude', ...SIT_KEYS, ...ARROW_KEYS]
    const BOOLEAN = ['grayscale', 'flip_x', 'flip_y', 'locked']
    item[key] = NUMERIC.includes(key) ? Number(value) : (BOOLEAN.includes(key) ? !!value : value)
    // No pivot and no group are null, never 0 or '' (a 0 pivot is the box's corner).
    if (key === 'pivot_x' || key === 'pivot_y') item[key] = Number.isFinite(Number(value)) && value !== null && value !== '' ? Number(value) : null
    if (key === 'group') item.group = typeof value === 'string' && value ? value : null
    // A width of null is "no width of its own", not zero: Number(null) is 0, which drew the layer
    // as a 0%-wide box the moment a save cleared its width.
    if (key === 'width' && (value === null || value === '' || value === undefined)) item.width = null
    // An arrow has no box to move or scale: its geometry and ink are repainted from its values.
    if (item.kind === 'arrow') {
      if (ARROW_KEYS.includes(key) || ['x', 'y', 'tint', 'opacity'].includes(key)) {
        this._paintArrow(item)
        this._placeArrowHandles(item)
      }
      return
    }

    switch (key) {
      case 'tint':
      case 'white_key':
      case 'grayscale':
      case 'tint_opacity':
      case 'blur': {
        const img = node.querySelector('img')
        if (img) img.style.filter = applyLayerFilter(this.host, item)
        break
      }
      case 'opacity':
        this._applyOpacity(node, item)
        break
      // A new pivot turns the layer about another point; a new group carries it differently.
      case 'pivot_x':
      case 'pivot_y':
        node.style.transform = this._transform(item)
        this._syncChrome(item)
        break
      case 'group': {
        const before = [...this._groups.keys()]
        this._place(node, item)
        node.style.height = `${this._heightPct(item)}%`
        node.style.transform = this._transform(item)
        this._applyOpacity(node, item)
        this._syncChrome(item)
        for (const id of before) this._syncGroupChrome(id)
        break
      }
      case 'blend':
        node.style.mixBlendMode = item.blend && item.blend !== 'normal' ? item.blend : ''
        break
      case 'edge':
        item.edge = layerEdge(item)
        node.querySelector('img')?.classList.toggle('paper-edge', item.edge === 'painted')
        break
      case 'crop':
      case 'mask_shape':
        item.crop = normalizeCrop(item.crop)
        item.mask_shape = item.mask_shape === 'circle' ? 'circle' : 'rect'
        this._applyCrop(item, node)
        break
      case 'scale':
      case 'height':
      case 'width': {
        node.style.height = `${this._heightPct(item)}%`
        const w = this._widthPct(item)
        // No explicit width means `max-content`, written out, never ''. Clearing the inline width
        // dropped the node to width:auto, which on an absolutely placed box is shrink-to-fit: it
        // is capped by the room between its left edge and the stage's right edge. The picture's
        // `max-width:100%` (Tailwind's reset) then followed the box down while its height stayed,
        // so every scale/height repaint squeezed a figure sideways, worse the further right it
        // stood. Any save that came back (a drag, a balloon edit) repainted through here.
        node.style.width = w === null ? 'max-content' : `${w}%`
        const liveImg = node.querySelector('img')
        if (liveImg) {
          liveImg.style.width = w === null ? 'auto' : '100%'
          liveImg.style.maxWidth = w === null ? 'none' : ''
          liveImg.style.objectFit = w === null ? '' : 'fill'
        }
        if (item.crop || item.mask_shape === 'circle') this._applyCrop(item, node)
        this._syncChrome(item)
        break
      }
      // A place typed into Settings > Pin to map: the picture goes there on the map at once.
      case 'lng':
      case 'lat': {
        if (!Number.isFinite(item[key])) break
        if (item.anchor === 'map' && this._projectPinnedItem(item)) {
          node.style.left = `${item.x}%`
          node.style.top = `${item.y}%`
          this._syncChrome(item)
        }
        break
      }
      case 'rotation':
      case 'flip_x':
      case 'flip_y':
        node.style.transform = this._transform(item)
        this._syncChrome(item)
        break
      case 'ambient':
      case 'ambient_speed':
      case 'ambient_amount':
        applyAmbient(node.querySelector('.art-ambient'), item, this._layers.indexOf(item))
        break
      // The editor's sprite-sheet controls: how the sheet plays, and how fast a loop runs.
      case 'frames_play':
      case 'frames_fps': {
        const body = node.querySelector(':scope > .art-ambient')
        if (!item.frames || !body) break
        item.frames = { ...item.frames, [key === 'frames_play' ? 'play' : 'fps']: key === 'frames_fps' ? Number(value) : value }
        mountFrames(body, body.querySelector(':scope > img'), item.frames)
        break
      }
      case 'x':
      case 'y':
        this._place(node, item)
        this._syncChrome(item)
        break
    }
    // A new box, mirror or waterline is a new mask (occlusion.js); built once per change.
    if (key === 'occlude' || (item.occlude && ['x', 'y', 'scale', 'height', 'width', 'flip_x', 'flip_y', 'waterline'].includes(key))) {
      this._occlude(item, node)
    }
    // Speed restyles the live foam in place (the animations keep their phase).
    const body = node.querySelector(':scope > .art-ambient')
    if (key === 'speed' && body?.querySelector(':scope > .sit-foam')) {
      applyFoamSpeed(body, item.foam, item.speed)
      return
    }
    // A new value, or a box that moved over another part of the backdrop: draw it again.
    if (SIT_KEYS.includes(key) || (sitSpec(item) && ['x', 'y', 'scale', 'height', 'width'].includes(key))) {
      this._sitIn(item, node)
    }
  }

  /**
   * How fast a boat layer is going, 0 (at anchor) to 1, while it plays: its bow wave and wake
   * follow at once. The hook for anything that drives a ship live (the power meter: wind fills,
   * the ship speeds up). Nothing is saved.
   */
  setSpeed(assetId, speed) {
    this.setLayerProp(assetId, 'speed', speed)
  }

  /**
   * A sprite-sheet layer at a level 0..1 (layer-frames.js 'wind'): the power meter's wind swells
   * the sails. Nothing is saved.
   */
  setFrame(assetId, level) {
    const item = this._layers.find(l => String(l.asset_id) === String(assetId))
    const node = item && this._nodeEl(item)
    showFrame(node?.querySelector(':scope > .art-ambient'), level)
  }

  /** A copy of one layer as the overlay holds it (the live values a player effect starts from). */
  layerData(assetId) {
    const item = this._layers.find(l => String(l.asset_id) === String(assetId))
    return item ? { ...item } : null
  }

  /**
   * Blend into the scene: waterline, reflection, contact shadow and colour match (sit-in-scene.js).
   * Drawn at once with the last (or a neutral) colour, then again once the backdrop is sampled
   * under this layer's box.
   */
  _sitIn(item, node = this._nodeEl(item)) {
    const body = node?.querySelector(':scope > .art-ambient')
    const img = body?.querySelector(':scope > img')
    if (!img) return
    const spec = renderSitIn(node, body, img, item, item.__colours ?? null)
    registerSitTuner(() => { for (const i of this._layers) this._sitIn(i) })
    const wasWashed = !!item.wash
    item.wash = null
    syncFrames(body, img)
    if (!spec) {
      if (wasWashed) img.style.filter = applyLayerFilter(this.host, item)
      syncFrames(body, img)
      return
    }
    const decoded = img.complete && img.naturalWidth
      ? Promise.resolve()
      : new Promise(resolve => { img.addEventListener('load', resolve, { once: true }); img.addEventListener('error', resolve, { once: true }) })
    // The backdrop for the colours, the layer's own picture for where its hull meets the water.
    Promise.all([backdropPixels(this._backdropUrl), spec.foam > 0 ? backdropPixels(img.src) : null, decoded]).then(([pixels, own]) => {
      if (this._nodeEl(item) !== node || !node.isConnected) return   // rebuilt or gone meanwhile
      const hostW = this.host.clientWidth || 1
      const hostH = this.host.clientHeight || 1
      const h = this._heightPct(item) / 100
      const w = (this._widthPct(item) ?? (node.offsetWidth / hostW) * 100) / 100
      const colours = sampleColours(pixels, { x: item.x / 100 - w / 2, y: item.y / 100 - h / 2, w, h }, hostW / hostH, spec.waterline)
      if (!colours) return
      colours.hull = hullSpan(own, 1 - spec.waterline)
      item.__colours = colours
      renderSitIn(node, body, img, item, colours)
      item.wash = spec.color_match > 0 && colours.around ? { rgb: colours.around, amount: spec.color_match } : null
      img.style.filter = applyLayerFilter(this.host, item)
      syncFrames(body, img)
    })
  }

  /**
   * Parallax drift for the editor preview: offset each layer by its depth × the camera pan,
   * synced to the same progress the background uses. progress 0 = rest (layer at its x/y).
   * The layer being dragged is skipped so editing isn't fought. progress≈0 resets to base.
   */
  setParallax(progress, motion) {
    const m = motion || {}
    const rect = this.host.getBoundingClientRect()
    const p = Number.isFinite(progress) ? progress : 0
    for (const item of this._layers) {
      const el = this.host.querySelector(`[data-layer-id="${artObjId(item.asset_id)}"]`)
      if (!el || el === this._dragNode) continue   // never fight the layer being dragged
      const dx = (m.panX || 0) / 100 * rect.width * p * item.depth
      const dy = (m.panY || 0) / 100 * rect.height * p * item.depth
      el.style.transform = this._transform(item, dx, dy)
      this._syncChrome(item)
    }
  }

  /**
   * The shot camera (camera.js), on the figures: `frameFor(depth)` gives a plane's translate (% of
   * the stage) and its scale about the stage centre — the same frame ParallaxScene puts on the
   * backdrop, so a figure stays on its spot of the plate through a push, pan or shake. A scale
   * about the stage centre is the node's own scale plus a move of its centre by (centre - middle)
   * x (scale - 1). null puts every layer back at rest.
   */
  setCamera(frameFor) {
    this._cameraFrame = frameFor || null
    // Called every frame of a move: the host box and the nodes are looked up once, not per frame.
    // The box is re-read when the stage resizes, the nodes when _render rebuilds them.
    if (!this._camRect) {
      this._camRect = this.host.getBoundingClientRect()
      if (!this._camResize && typeof ResizeObserver === 'function') {
        this._camResize = new ResizeObserver(() => { this._camRect = null })
        this._camResize.observe(this.host)
      }
    }
    if (!this._camNodes) {
      this._camNodes = new Map([...this.host.querySelectorAll('[data-layer-id]')].map(n => [n.dataset.layerId, n]))
    }
    const rect = this._camRect
    for (const item of this._layers) {
      const el = this._camNodes.get(artObjId(item.asset_id))
      if (!el || el === this._dragNode) continue   // never fight the layer being dragged
      if (!frameFor) {
        el.style.transform = this._transform(item)
        continue
      }
      const f = frameFor(item.depth)
      const px = (n) => Math.round(n * 100) / 100
      const at = this._disp(item)
      const dx = px((f.translateX / 100) * rect.width + ((at.x - 50) / 100) * rect.width * (f.scale - 1))
      const dy = px((f.translateY / 100) * rect.height + ((at.y - 50) / 100) * rect.height * (f.scale - 1))
      el.style.transform = this._transform(item, dx, dy) + (f.scale !== 1 ? ` scale(${f.scale})` : '')
      this._syncChrome(item)
    }
  }

  /**
   * Run every layer's entrance, as configured in the Animate tab.
   *
   * Called when a scene starts — by the player on playback, and by the editor when the teacher
   * loads or previews a scene, so what they set is what they see. Layers with no entrance are
   * left alone rather than animated to their existing state, which would flicker.
   */
  playEntrances() {
    this.cancelEntrances()
    for (const item of this._layers) {
      if (!item.anim || item.anim === 'none') continue
      const el = this.host.querySelector(`[data-layer-id="${artObjId(item.asset_id)}"]`)
      if (!el) continue
      const anim = playEntrance(el, {
        anim: item.anim,
        delay: item.anim_delay,
        ease: item.anim_ease,
        duration: item.anim_duration,
        baseTransform: this._transform(item),
      })
      if (anim) this._entrances.push(anim)
    }
  }

  /**
   * At scene time `t` (seconds), hide each layer whose timeline bar has ended. The player's scene clock
   * calls this every frame, so a pause or a seek lands where the editor's timeline shows it.
   */
  applyLeaves(t) {
    for (const item of this._layers) {
      if (!Number.isFinite(item.anim_until)) continue
      const el = this.host.querySelector(`[data-layer-id="${artObjId(item.asset_id)}"]`)
      if (el) el.style.visibility = t >= item.anim_until ? 'hidden' : ''
    }
  }

  /**
   * Run every layer's exit — the Build Out, at the end of the scene.
   *
   * Returns how long the longest one takes, so a caller that wants the scene to WAIT for the
   * layers to leave knows how much time to allow rather than guessing.
   *
   * @returns {number} milliseconds until the last layer has gone
   */
  playExits() {
    this.cancelEntrances()
    let longest = 0
    for (const item of this._layers) {
      if (!item.anim_out || item.anim_out === 'none') continue
      const el = this.host.querySelector(`[data-layer-id="${artObjId(item.asset_id)}"]`)
      if (!el) continue
      const anim = playExit(el, {
        anim: item.anim_out,
        delay: item.anim_out_delay,
        ease: item.anim_out_ease,
        duration: item.anim_out_duration,
        baseTransform: this._transform(item),
      })
      if (anim) this._entrances.push(anim)
      // Measured from what the teacher ASKED for, not from whether an Animation object came back:
      // the scene's pacing must be the same every time, not a function of the browser's WAAPI.
      longest = Math.max(longest, (item.anim_out_delay || 0) * 1000 + (item.anim_out_duration || 0))
    }

    return longest
  }

  /**
   * Stop any entrance still running. A delayed entrance outlives the scene that owns it — without
   * this, a layer from the previous scene keeps fading in over the new one, or is left stranded
   * mid-transform because its animation was cancelled by a re-render instead of finished.
   */
  cancelEntrances() {
    for (const anim of this._entrances) {
      try { anim.cancel() } catch (_) { /* already finished */ }
    }
    this._entrances = []
  }

  clear() { this.cancelEntrances(); this.setLayers([]) }

  /** Whether the whole clipart group sits ABOVE the text overlay (drives the host z-index).
   *  Stored here so the object list can read it back when it rebuilds its rows. */
  setOnTop(onTop) { this.onTop = !!onTop; this._applyStacking() }

  /**
   * Where the layer NODES sit in the surrounding stacking order: normal, and when the teacher
   * has stacked the clipart above the text overlay.
   *
   * The z-index belongs on the nodes and never on the host, because a positioned host WITH a
   * z-index is a stacking context — and that traps mix-blend-mode inside the overlay, where the
   * backdrop is empty and a blend has nothing to mix with. Keeping the host transparent to
   * stacking lets a node blend against what is really behind it: the map, or the scene art.
   * (A node having its own transform is fine — an element's own stacking context doesn't stop
   * it blending with its parent's group; only an ANCESTOR's does.)
   */
  setStackLevels(normal, top) {
    this._zNormal = normal
    this._zTop = top
    this._applyStacking()
  }

  _applyStacking() {
    const z = String(this.onTop ? this._zTop : this._zNormal)
    for (const item of this._layers) {
      const el = this.host.querySelector(`[data-layer-id="${artObjId(item.asset_id)}"]`)
      if (el) el.style.zIndex = z
    }
  }

  /**
   * Reorder the clipart layers from the object list. `idsTopFirst` is the asset ids in panel
   * order — front-most (visually on top) first. The overlay paints `_layers` in array order,
   * so the last element is drawn on top; `_layers` is therefore the reverse of the panel order.
   * Returns the new paint order (bottom-first) for the server to persist.
   */
  reorder(idsTopFirst) {
    const byId = new Map(this._layers.map(l => [String(l.asset_id), l]))
    const topFirst = idsTopFirst.map(id => byId.get(String(id))).filter(Boolean)
    // Any layer the panel didn't mention stays at the visual bottom.
    for (const l of this._layers) if (!topFirst.includes(l)) topFirst.unshift(l)
    this._layers = topFirst.reverse()
    this._render()
    return this._layers.map(l => l.asset_id)
  }

  // ── Selection (kept in sync with the object list, same event as TextOverlayLayer) ──
  select(id) {
    this._selectedId = id
    this._applySelection()
    window.dispatchEvent(new CustomEvent('scene-object-selected', { detail: { id } }))
  }

  /** Ring a layer again after the stage was rebuilt, without a selection event (nothing changed hands). */
  restoreSelection(id) {
    if (!this._layers.some(item => artObjId(item.asset_id) === id)) return
    this._selectedId = id
    this._applySelection()
  }

  _applySelection() {
    for (const item of this._layers) {
      const chrome = this._chromeEl(item)
      const on = artObjId(item.asset_id) === this._selectedId
      if (chrome) chrome.style.display = on ? 'block' : 'none'
      if (chrome?._pivot) chrome._pivot.style.display = on && !item.locked ? 'block' : 'none'
      if (on) this._syncChrome(item)
    }
    for (const id of this._groups.keys()) this._syncGroupChrome(id)
  }

  _chromeEl(item) {
    return this.host.querySelector(`[data-layer-chrome="${artObjId(item.asset_id)}"]`)
  }

  _nodeEl(item) {
    return this.host.querySelector(`[data-layer-id="${artObjId(item.asset_id)}"]`)
  }

  /**
   * Copy the layer's geometry onto its chrome, which is a SIBLING rather than a child.
   *
   * The ring and handles have to live outside the blended node: a blend applies to the node's
   * whole rendered subtree, so handles inside it would be multiplied into the map and become
   * invisible exactly when the teacher needs to grab them. Width is measured rather than copied
   * because the node is width:max-content — it sizes itself to the image's aspect.
   */
  _syncChrome(item) {
    if (item.kind === 'arrow') return this._placeArrowHandles(item)
    const node = this._nodeEl(item)
    const chrome = this._chromeEl(item)
    if (!node || !chrome) return
    chrome.style.left = node.style.left
    chrome.style.top = node.style.top
    chrome.style.height = node.style.height
    chrome.style.transform = node.style.transform
    const w = node.offsetWidth
    if (w) chrome.style.width = `${w}px`
    // The pivot stands where the layer turns about (its middle plus its offset in the box: the turn keeps it there).
    if (chrome._pivot && chrome._pivot.style.display !== 'none') {
      const W = this.host.clientWidth || 1
      const H = this.host.clientHeight || 1
      const at = this._disp(item)
      const [px, py] = layerPivotAt({ cx: (at.x / 100) * W, cy: (at.y / 100) * H, bw: node.offsetWidth, bh: node.offsetHeight, pivot: layerPivot(item) })
      chrome._pivot.style.left = `${px}px`
      chrome._pivot.style.top = `${py}px`
    }
    if (item.group) this._syncGroupChrome(item.group)
  }

  _render() {
    this.host.innerHTML = ''
    this._camNodes = null   // the camera's node map points at the nodes just thrown away
    for (const item of this._layers) {
      this.host.appendChild(this._node(item))
      if (!this.readonly) this.host.appendChild(this._chrome(item))
    }
    for (const item of this._layers) this._syncChrome(item)
    this._syncGroupChromes()
    this._applySelection()
    // A finished camera move asks for no more frames; rebuilt nodes still take its last pose.
    if (this._cameraFrame) this.setCamera(this._cameraFrame)
  }

  /**
   * The editor chrome for one layer: selection ring plus four corner handles, in an element that
   * never carries the layer's blend, opacity or blur. Playback gets none of this.
   */
  _chrome(item) {
    if (item.kind === 'arrow') return this._arrowChrome(item)
    const chrome = document.createElement('div')
    chrome.dataset.layerChrome = artObjId(item.asset_id)
    if (!item.embed) chrome.addEventListener('dblclick', (e) => this._openEditor(e, item))
    chrome.style.cssText = `position:absolute; display:none; pointer-events:none; box-sizing:border-box;
      transform-origin:center; box-shadow:0 0 0 2px #38bdf8; z-index:${this._zTop + 1};`

    const node = this._nodeEl(item)

    // Rotate grip, held off the top edge on a short stem — the convention every design tool uses,
    // and it keeps the grip clear of the corner handle it would otherwise sit on.
    const stem = document.createElement('div')
    stem.style.cssText = `position:absolute; left:calc(50% - 1px); top:-22px; width:2px; height:18px;
      background:#38bdf8; pointer-events:none;`
    chrome.appendChild(stem)

    const spin = document.createElement('div')
    spin.dataset.rotateHandle = '1'
    spin.setAttribute('data-tooltip', t('Drag to rotate · hold Shift for 15°'))
    spin.style.cssText = `position:absolute; left:calc(50% - 6px); top:-34px; width:12px; height:12px;
      border-radius:50%; background:#fff; border:1px solid rgba(15,23,42,0.55); cursor:grab;
      box-shadow:0 1px 3px rgba(0,0,0,0.4); touch-action:none; pointer-events:auto;`
    chrome.appendChild(spin)
    if (node) this._wireRotate(item, node, spin)

    const crops = croppable(item)
    for (const c of HANDLES) {
      if (crops && c.axis !== 'both') continue   // a picture's middle handles crop (CROP_HANDLES)
      const handle = document.createElement('div')
      handle.dataset.scaleHandle = '1'
      handle.setAttribute('data-tooltip', t('Drag to resize'))
      handle.style.cssText = handleCss(c.pos, c.cursor)
      chrome.appendChild(handle)
      if (node) this._wireScale(item, node, handle, c)
    }
    if (crops) {
      for (const c of CROP_HANDLES) {
        const handle = document.createElement('div')
        handle.dataset.cropHandle = c.side
        handle.setAttribute('data-tooltip', t('Drag to crop'))
        handle.style.cssText = cropHandleCss(c.pos, c.cursor, c.across)
        chrome.appendChild(handle)
        if (node) this._wireCrop(item, node, handle, c.side)
      }
    }

    // The point it turns about (art-groups.js): on the stage beside the chrome, so it never turns or scales with it.
    const pivot = this._pivotDot()
    pivot.dataset.layerPivot = artObjId(item.asset_id)
    chrome._pivot = pivot
    this._wirePivotDrag(pivot, { item })
    queueMicrotask(() => { if (chrome.isConnected) chrome.after(pivot) })

    return chrome
  }

  _node(item) {
    if (item.kind === 'arrow') return this._arrowNode(item)
    const node = document.createElement('div')
    node.dataset.layerId = artObjId(item.asset_id)
    node._shiftPx = () => this.shiftPx(item.asset_id)   // read by the balloon this figure speaks (BalloonLayer)
    // width:max-content so the node sizes to the image's natural aspect at the given height.
    // (A plain shrink-to-fit box collapses to a wrong tall/narrow shape when the child img
    // uses percentage height — that distorted the selection box.)
    // Playback nodes are inert (pointer-events:none) so a student can't drag the decoration and it
    // never steals a map pan; editor nodes catch pointers to move/select.
    const interact = this.readonly
      ? 'pointer-events:none; cursor:default;'
      : 'pointer-events:auto; cursor:grab;'

    if (item.embed) {
      // 3D / video layer — an <iframe> instead of an <img>. It has no intrinsic aspect, so give the
      // node an explicit ratio (video 16:9, model viewer 4:3) and derive width from the % height.
      const ratio = item.embed.type === 'video' ? '16 / 9' : '4 / 3'
      node.style.cssText = `position:absolute; left:${this._disp(item).x}%; top:${this._disp(item).y}%; height:${this._heightPct(item)}%;
        aspect-ratio:${ratio}; width:auto; transform:${this._transform(item)}; transform-origin:center;
        z-index:${this.onTop ? this._zTop : this._zNormal}; ${interact} touch-action:none; user-select:none;`

      const frame = document.createElement('iframe')
      // Playback: a YouTube layer loses YouTube's own bar and follows the lesson's play/pause
      // (youtube-control.js). It is already inert to taps, below.
      const drivenYouTube = this.readonly && item.embed.type === 'video' && isYouTubeSrc(item.embed.src)
      frame.src = drivenYouTube ? lessonYouTubeSrc(item.embed.src) : item.embed.src
      if (drivenYouTube) queueMicrotask(() => { if (frame.isConnected) controlYouTube(frame) })
      frame.title = item.title || item.embed.title || '3D / video'
      frame.setAttribute('frameborder', '0')
      frame.setAttribute('allow', 'autoplay; fullscreen; xr-spatial-tracking; encrypted-media; picture-in-picture')
      frame.setAttribute('allowfullscreen', 'true')
      // Editor: the iframe must NOT eat pointer events or the layer can't be dragged — a transparent
      // shield over it is the drag surface. Playback: a Sketchfab model stays interactive (rotate),
      // a video stays inert (it just plays); both never block a map pan because the host is pe:none.
      // A 3D model's own settings: can it be grabbed, and what sits behind it. `interact` off
      // makes it a moving picture — the right thing behind narration — and matters here as well as
      // in the viewer URL, because pointer-events is what actually stops a grab.
      const opts = item.embed.opts || {}
      const canGrab = opts.interact !== false
      const live = this.readonly && item.embed.type === 'sketchfab' && canGrab
      // 'none' means the model was cut out of its studio backdrop, so anything but transparent here
      // would put the black box straight back. Glass frosts what is behind it; a hex is painted flat.
      const bg = item.embed.type === 'sketchfab' ? (opts.bg ?? 'none') : '#000'
      const solid = typeof bg === 'string' && /^#[0-9a-f]{6}$/i.test(bg)
      frame.style.cssText = `position:absolute; inset:0; width:100%; height:100%; display:block; border:0;
        pointer-events:${live ? 'auto' : 'none'}; border-radius:6px; overflow:hidden;
        background:${solid ? bg : 'transparent'};`
      if (bg === 'glass') {
        // The frosting has to sit BEHIND the iframe, which is transparent, so it goes on the node.
        node.style.background = 'rgba(148,163,184,0.14)'
        node.style.backdropFilter = 'blur(10px) saturate(120%)'
        node.style.borderRadius = '10px'
        node.style.boxShadow = 'inset 0 0 0 1px rgba(255,255,255,0.16)'
      }
      node.appendChild(frame)
      this._applyOpacity(node, item)

      if (!this.readonly) {
        const shield = document.createElement('div')
        shield.style.cssText = 'position:absolute; inset:0; pointer-events:auto; cursor:grab; background:transparent;'
        node.appendChild(shield)
        this._wireDrag(item, node)
      }
      return node
    }

    // width:max-content so the node sizes to the image's natural aspect at the given height.
    // (A plain shrink-to-fit box collapses to a wrong tall/narrow shape when the child img
    // uses percentage height — that distorted the selection box.)
    // Playback nodes are inert (pointer-events:none) so a student can't drag the decoration and it
    // never steals a map pan; editor nodes catch pointers to move/select.
    node.style.cssText = `position:absolute; left:${this._disp(item).x}%; top:${this._disp(item).y}%; height:${this._heightPct(item)}%;
      ${this._widthCss(item)} transform:${this._transform(item)}; transform-origin:center;
      z-index:${this.onTop ? this._zTop : this._zNormal}; ${interact} touch-action:none; user-select:none;`

    const img = document.createElement('img')
    img.src = item.url
    img.alt = item.title
    img.draggable = false
    // With no explicit width the node hugs the image and `width:auto` keeps its natural aspect.
    // Once a teacher unlocks the aspect and types a width, the box is theirs and the picture is
    // stretched to it — `contain` would letterbox and leave the ring around empty space.
    // `max-width:none` because Tailwind's reset caps every img at 100% of its box: should the box
    // ever be narrower than the picture, the picture must overflow it, never squeeze into it.
    img.style.cssText = this._widthPct(item) === null
      ? 'height:100%; width:auto; max-width:none; display:block; pointer-events:none; user-select:none;'
      : 'height:100%; width:100%; object-fit:fill; display:block; pointer-events:none; user-select:none;'
    // The node sizes itself to the image's aspect, so the chrome can only be measured once the
    // file has decoded. Without this the ring is a sliver on first paint.
    img.addEventListener('load', () => this._syncChrome(item), { once: true })
    // Depth-of-field blur + opacity preview from the Format panel.
    // Applied to the IMG, not the node, so the selection ring stays crisp.
    // One property for the whole treatment — white key, grayscale, tint and blur compose into a
    // single CSS filter, so they can't overwrite one another.
    const filter = applyLayerFilter(this.host, item)
    if (filter) img.style.filter = filter
    // Blend on the NODE, not the img: the node carries the transform, which makes it a stacking
    // context, so a blend on the img would only ever mix with the node's own empty backdrop.
    // On the node it mixes with whatever the overlay sits over — which is the point of Multiply.
    if (item.blend && item.blend !== 'normal') node.style.mixBlendMode = item.blend
    // The painted paper edge masks the picture itself, so the selection ring stays square.
    if (item.edge === 'painted') img.classList.add('paper-edge')
    // Ambient motion on its own inner wrapper, so it composes with the node's transform (position,
    // rotation, parallax, entrance) instead of replacing it. Origin bottom-centre = the image's base.
    const amb = document.createElement('div')
    amb.className = 'art-ambient'
    amb.style.cssText = 'height:100%; transform-origin:50% 100%; pointer-events:none;'
    amb.appendChild(img)
    this._applyOpacity(amb, item)
    mountFrames(amb, img, item.frames)
    applyAmbient(amb, item, this._layers.indexOf(item))
    node.appendChild(amb)
    if (item.crop || item.mask_shape === 'circle') this._applyCrop(item, node)
    this._sitIn(item, node)
    this._occlude(item, node)

    this._wireDrag(item, node)
    if (!this.readonly && !item.embed) {
      node.addEventListener('dblclick', (e) => {
        if (this._onEmptyPixels(item, node, e)) return
        this._openEditor(e, item)
      })
    }
    return node
  }

  /**
   * Double-click opens the picture dialog for THIS picture, as it is shown (editor/cutout-dialog.js). Bound on the node
   * AND on its selection frame: after the first click the frame's handles lie over the picture, and the second click
   * of a double-click lands on them.
   */
  _openEditor(e, item) {
    e.stopPropagation()
    window.dispatchEvent(new CustomEvent('image-edit:open', { detail: {
      id: artObjId(item.asset_id),
      title: item.title,
      original: item.url,
      from: null,
      edited: !!item.original_url,
      el: this.host,
    } }))
  }


  /** The overlay's box in stage units' aspect (w / h). A stage with no size yet reads as 16:9. */
  _aspect() {
    const w = this.host?.clientWidth || 0
    const h = this.host?.clientHeight || 0
    return w && h ? w / h : 16 / 9
  }

  /**
   * A vector arrow's node: one full-stage SVG, transparent to the pointer except its own paths, so
   * the picture under it and the other layers stay usable. Playback paints the same paths inert.
   */
  _arrowNode(item) {
    const node = document.createElement('div')
    node.dataset.layerId = artObjId(item.asset_id)
    node.style.cssText = `position:absolute; inset:0; width:100%; height:100%; pointer-events:none;
      z-index:${this.onTop ? this._zTop : this._zNormal};`
    const svg = document.createElementNS(SVG_NS, 'svg')
    svg.setAttribute('preserveAspectRatio', 'none')
    svg.style.cssText = 'position:absolute; inset:0; width:100%; height:100%; overflow:visible; pointer-events:none;'
    const editable = !this.readonly
    // The hit path is wider than the shaft, so a thin arrow is easy to grab. Transparent, not hidden.
    const hit = svgPath({ stroke: 'transparent', fill: 'none', 'pointer-events': editable ? 'stroke' : 'none' })
    const shaft = svgPath({ fill: 'none', 'pointer-events': 'none' })
    const head = svgPath({ 'pointer-events': editable ? 'visiblePainted' : 'none' })
    svg.append(hit, shaft, head)
    node.appendChild(svg)
    if (editable) {
      this._wireArrowBody(item, hit)
      this._wireArrowBody(item, head)
    }
    this._paintArrow(item, svg)
    return node
  }

  /** Repaint an arrow's three paths in place (its shaft, head and hit area), from its values. */
  _paintArrow(item, svg = this._nodeEl(item)?.querySelector(':scope > svg')) {
    if (!svg) return
    const { viewBox, shaft, head, width, fill } = arrowPaths(item, this._aspect())
    const ink = item.tint || '#000'
    const [hit, body, tip] = svg.querySelectorAll('path')
    svg.setAttribute('viewBox', viewBox)
    svg.style.opacity = item.opacity < 1 ? String(Math.max(0.05, item.opacity)) : ''
    hit.setAttribute('d', shaft)
    hit.setAttribute('stroke-width', String(width + 2))
    body.setAttribute('d', shaft)
    body.setAttribute('stroke', ink)
    body.setAttribute('stroke-width', String(width))
    tip.setAttribute('d', head)
    tip.setAttribute('stroke', ink)
    tip.setAttribute('stroke-width', String(width))
    tip.setAttribute('fill', fill ? ink : 'none')
  }

  /** The editor's handles for an arrow: five dots, placed by _placeArrowHandles. Nothing boxes it. */
  _arrowChrome(item) {
    const chrome = document.createElement('div')
    chrome.dataset.layerChrome = artObjId(item.asset_id)
    chrome.style.cssText = `position:absolute; inset:0; display:none; pointer-events:none; z-index:${this._zTop + 1};`
    for (const [name, tip, cursor] of ARROW_HANDLES) {
      const handle = document.createElement('div')
      handle.dataset.arrowHandle = name
      handle.setAttribute('data-tooltip', t(tip))
      handle.style.cssText = `${handleCss('top:0; left:0;', cursor)} transform:translate(-50%, -50%);`
      chrome.appendChild(handle)
      this._wireArrowHandle(item, handle, name)
    }
    return chrome
  }

  _placeArrowHandles(item) {
    const chrome = this._chromeEl(item)
    if (!chrome) return
    const at = arrowHandles(item, this._aspect())
    for (const handle of chrome.querySelectorAll('[data-arrow-handle]')) {
      const [x, y] = at[handle.dataset.arrowHandle]
      handle.style.left = `${x}%`
      handle.style.top = `${y}%`
    }
  }

  /** A press in % of the stage. */
  _pointPct(ev) {
    const r = this.host.getBoundingClientRect()
    return [((ev.clientX - r.left) / r.width) * 100, ((ev.clientY - r.top) / r.height) * 100]
  }

  /** Drag the arrow's body: the whole arrow moves, start and end together. */
  _wireArrowBody(item, el) {
    el.addEventListener('pointerdown', (e) => {
      if (item.locked) return
      this.select(artObjId(item.asset_id))
      const [sx, sy] = this._pointPct(e)
      const origin = { x: item.x, y: item.y, ex: item.end_x, ey: item.end_y }
      let dragging = false
      const onMove = (ev) => {
        if (!dragging && Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY) < DRAG_THRESHOLD_PX) return
        dragging = true
        const [px, py] = this._pointPct(ev)
        const dx = px - sx
        const dy = py - sy
        item.x = clampRange(origin.x + dx, [0, 100])
        item.y = clampRange(origin.y + dy, [0, 100])
        item.end_x = clampRange(origin.ex + dx, ARROW_LIMITS.end_x)
        item.end_y = clampRange(origin.ey + dy, ARROW_LIMITS.end_y)
        this._paintArrow(item)
        this._placeArrowHandles(item)
      }
      const onUp = () => {
        window.removeEventListener('pointermove', onMove)
        window.removeEventListener('pointerup', onUp)
        if (dragging) this._emitArrow(item)
      }
      window.addEventListener('pointermove', onMove)
      window.addEventListener('pointerup', onUp)
    })
  }

  /** Drag one handle: the dot moves a point, the others set their own value from where the hand is. */
  _wireArrowHandle(item, el, name) {
    el.addEventListener('pointerdown', (e) => {
      e.stopPropagation()
      if (item.locked) return
      this.select(artObjId(item.asset_id))
      let moved = false
      const onMove = (ev) => {
        if (!moved && Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY) < DRAG_THRESHOLD_PX) return
        moved = true
        this._setArrowHandle(item, name, this._pointPct(ev))
        this._paintArrow(item)
        this._placeArrowHandles(item)
      }
      const onUp = () => {
        window.removeEventListener('pointermove', onMove)
        window.removeEventListener('pointerup', onUp)
        // A press that does not move only selects: nothing is written.
        if (moved) this._emitArrow(item)
      }
      window.addEventListener('pointermove', onMove)
      window.addEventListener('pointerup', onUp)
    })
  }

  _setArrowHandle(item, name, [px, py]) {
    const aspect = this._aspect()
    if (name === 'start') {
      item.x = clampRange(px, [0, 100])
      item.y = clampRange(py, [0, 100])
    } else if (name === 'end') {
      item.end_x = clampRange(px, ARROW_LIMITS.end_x)
      item.end_y = clampRange(py, ARROW_LIMITS.end_y)
    } else if (name === 'bend') {
      item.bend = bendFromPoint(item, [px, py], aspect)
    } else if (name === 'shaft') {
      item.shaft = shaftFromPoint(item, [px, py], aspect)
    } else if (name === 'head') {
      item.head = headFromPoint(item, [px, py], aspect)
    }
  }

  /**
   * The end of an arrow gesture: the values go to the server as one save (the arrow's own keys,
   * so the bridge can tell them from a picture's move), and the timeline keys them if animated.
   */
  _emitArrow(item) {
    const values = {
      x: roundTo(item.x, 100),
      y: roundTo(item.y, 100),
      end_x: roundTo(item.end_x, 100),
      end_y: roundTo(item.end_y, 100),
      bend: roundTo(item.bend, 1000),
      shaft: roundTo(item.shaft, 1000),
      head: roundTo(item.head, 1000),
    }
    this.onChange?.(item.asset_id, values)
    window.dispatchEvent(new CustomEvent('scene-object-edited', { detail: { target: `arw:${item.asset_id}`, values } }))
  }

  // Drag anywhere on the layer to move it; a press that doesn't move just selects.
  /** Is this point on the picture's empty pixels? Those are not the layer. Unknown (no mask yet, no picture) is the layer. */
  _onEmptyPixels(item, node, e) {
    const mask = item.url && !item.embed ? this._masks.get(item.url) : null
    if (!mask) return false
    const box = picturePoint(e.clientX, e.clientY, node.getBoundingClientRect(), node.offsetWidth, node.offsetHeight,
      { rotation: item.rotation ?? 0, flipX: !!item.flip_x, flipY: !!item.flip_y })
    // Outside a circle mask is empty too; inside a crop the box is only part of the picture.
    if (item.mask_shape === 'circle') {
      const r = Math.min(node.offsetWidth, node.offsetHeight) / 2
      if (Math.hypot((box.fx - 0.5) * node.offsetWidth, (box.fy - 0.5) * node.offsetHeight) > r) return true
    }
    const { fx, fy } = croppable(item) ? boxToPicture(item.crop, box.fx, box.fy) : box
    return alphaAt(mask, fx, fy) <= DRAWN_ALPHA
  }

  /** Hand a press on empty pixels to whatever is under it: another layer, or the stage. */
  _passDown(node, e) { passPress(node, e) }

  _wireDrag(item, node) {
    if (!this.readonly && item.url && !item.embed && !this._masks.has(item.url)) {
      this._masks.set(item.url, null)
      loadAlphaMask(item.url).then((mask) => { this._masks.set(item.url, mask) }).catch(() => {})
    }
    node.addEventListener('pointermove', (e) => {
      if (!e.buttons) node.style.cursor = this._onEmptyPixels(item, node, e) ? 'default' : 'grab'
    })
    node.addEventListener('pointerdown', (e) => {
      // Locked: not this layer's press at all, as if it were not there (Figma's lock). The layer list unlocks it.
      if (item.locked) { this._passDown(node, e); return }
      if (e.target === node || e.target.tagName === 'IMG') {
        if (this._onEmptyPixels(item, node, e)) { this._passDown(node, e); return }
      }
      if (e.target.dataset && (e.target.dataset.scaleHandle || e.target.dataset.rotateHandle)) return   // handles resize/rotate, not drag
      // A grouped layer moves its whole group, unless it is the one selected (its row in the layer list) or the press
      // holds Cmd / Ctrl (Photoshop's auto-select off): then the layer moves inside its group.
      const group = this._groupOf(item)
      if (group && !this.readonly && this._selectedId !== artObjId(item.asset_id) && !(e.metaKey || e.ctrlKey)) {
        this._dragGroup(group, e, node)
        return
      }
      this.select(artObjId(item.asset_id))
      const startX = e.clientX, startY = e.clientY
      const rect = this.host.getBoundingClientRect()
      const origin = { x: item.x, y: item.y }
      let dragging = false

      // Loose bounds: the centre may go well past the stage edges so clipart can sit partly
      // (or mostly) off-canvas — still recoverable via the object list / Layers panel.
      const clamp = () => {
        item.x = Math.min(150, Math.max(-50, item.x))
        item.y = Math.min(150, Math.max(-50, item.y))
      }
      // The chrome is a sibling, so it has to be moved with the layer on every frame of a drag.
      const paint = () => {
        this._place(node, item)
        this._syncChrome(item)
      }

      const onMove = (ev) => {
        const dx = ev.clientX - startX, dy = ev.clientY - startY
        if (!dragging && Math.hypot(dx, dy) < DRAG_THRESHOLD_PX) return
        if (!dragging) {
          dragging = true; node.style.cursor = 'grabbing'
          this._dragNode = node   // pause parallax drift on this layer while editing
          clearOcclusion(node)    // the whole figure while it moves; its mask comes back on release
          node.style.transform = this._transform(item)   // drop any parallax offset so drag is 1:1
          try { node.setPointerCapture?.(ev.pointerId) } catch (_) { /* synthetic/edge pointers throw */ }
        }
        const [lx, ly] = localDelta((dx / rect.width) * 100, (dy / rect.height) * 100, this._groupOf(item), rect.width, rect.height)
        item.x = origin.x + lx
        item.y = origin.y + ly
        clamp(); paint()
        this._fitGhost(item, node)
        // Magnetic snap to ruler guides (edges/centre of the layer).
        const guides = window.__guides
        if (guides && typeof guides.snap === 'function') {
          const { dx: sdx, dy: sdy } = guides.snap(node.getBoundingClientRect())
          if (sdx || sdy) {
            const [lx, ly] = localDelta((sdx / rect.width) * 100, (sdy / rect.height) * 100, this._groupOf(item), rect.width, rect.height)
            item.x += lx
            item.y += ly
            clamp(); paint()
          }
        }
      }
      const onUp = () => {
        window.removeEventListener('pointermove', onMove)
        window.removeEventListener('pointerup', onUp)
        node.style.cursor = 'grab'
        if (dragging) { this._dragNode = null; this._emit(item) }
      }
      window.addEventListener('pointermove', onMove)
      window.addEventListener('pointerup', onUp)
    })
  }

  /**
   * Resize by dragging a handle, with the OPPOSITE side anchored so the layer grows toward the
   * hand instead of about its centre.
   *
   * A corner measures the diagonal; an edge measures only its own axis. Either way the result is
   * a single `scale`, because the layer takes its width from the image's aspect — so an edge drag
   * resizes proportionally rather than stretching the artwork out of shape.
   */
  _wireScale(item, node, handle, spec) {
    const { name, axis } = spec
    handle.addEventListener('pointerdown', (e) => {
      e.stopPropagation()
      e.preventDefault()
      if (item.locked) return   // a locked layer keeps its size and angle
      this.select(artObjId(item.asset_id))
      this._dragNode = node   // pause parallax drift while resizing
      node.style.transform = this._transform(item)   // drop any parallax offset first
      const r = node.getBoundingClientRect()
      const startScale = item.scale
      // What the drag is measured against, and where the layer is pinned while it happens.
      // sx/sy point from the anchor back toward the centre.
      const A = {
        tl: { ax: r.right, ay: r.bottom, sx: -1, sy: -1 },
        tr: { ax: r.left,  ay: r.bottom, sx: 1,  sy: -1 },
        bl: { ax: r.right, ay: r.top,    sx: -1, sy: 1 },
        br: { ax: r.left,  ay: r.top,    sx: 1,  sy: 1 },
        n:  { ax: r.left,  ay: r.bottom, sx: 0,  sy: -1 },
        s:  { ax: r.left,  ay: r.top,    sx: 0,  sy: 1 },
        w:  { ax: r.right, ay: r.top,    sx: -1, sy: 0 },
        e:  { ax: r.left,  ay: r.top,    sx: 1,  sy: 0 },
      }[name] || { ax: r.left, ay: r.top, sx: 1, sy: 1 }
      const startSpan = axis === 'y' ? (r.height || 1)
        : axis === 'x' ? (r.width || 1)
        : (Math.hypot(r.width, r.height) || 1)
      // An edge keeps the centre on its other axis exactly where it was.
      const cxFixed = r.left + r.width / 2
      const cyFixed = r.top + r.height / 2

      const onMove = (ev) => {
        const span = axis === 'y' ? Math.abs(ev.clientY - A.ay)
          : axis === 'x' ? Math.abs(ev.clientX - A.ax)
          : Math.hypot(ev.clientX - A.ax, ev.clientY - A.ay)
        const s = Math.min(MAX_SCALE, Math.max(MIN_SCALE, startScale * (span / startSpan)))
        const f = s / startScale
        const cxClient = A.sx === 0 ? cxFixed : A.ax + A.sx * (r.width * f) / 2
        const cyClient = A.sy === 0 ? cyFixed : A.ay + A.sy * (r.height * f) / 2
        const host = this.host.getBoundingClientRect()
        item.scale = s
        // Where the middle is on screen, as the layer's own place (inside its group, when it has one).
        const own = releaseMember({ x: (cxClient - host.left) / host.width * 100, y: (cyClient - host.top) / host.height * 100 }, this._groupOf(item), host.width, host.height)
        item.x = own.x
        item.y = own.y
        this._place(node, item)
        node.style.height = `${this._heightPct(item)}%`   // scale lives in height, not transform
        this._syncChrome(item)
      }
      const onUp = () => {
        window.removeEventListener('pointermove', onMove)
        window.removeEventListener('pointerup', onUp)
        this._dragNode = null
        this._emit(item)
      }
      window.addEventListener('pointermove', onMove)
      window.addEventListener('pointerup', onUp)
      try { handle.setPointerCapture(e.pointerId) } catch (_) { /* synthetic/edge pointers */ }
    })
  }

  /**
   * Persist a layer after a drag / resize / pin toggle.
   *
   * A pinned layer's PLACE is the thing that has to survive: x/y are only where the current
   * camera happens to put it, so the final screen position is turned back into a lng/lat here.
   * Do that before the save and an icon dropped on a city is still on that city after a pan.
   */
  /**
   * Drag the grip to turn the layer about its centre.
   *
   * The angle is simply where the pointer is relative to the layer's middle, offset so the grip
   * follows the hand rather than jumping to it. Shift snaps to 15°, which is how a teacher gets a
   * clean 45° or back to level without nudging at it.
   */
  _wireRotate(item, node, handle) {
    handle.addEventListener('pointerdown', (e) => {
      e.stopPropagation()
      e.preventDefault()
      if (item.locked) return   // a locked layer keeps its size and angle
      this.select(artObjId(item.asset_id))
      this._dragNode = node

      // It turns about its pivot (its middle unless moved), carried by its group when it has one.
      const host = this.host.getBoundingClientRect()
      const at = this._disp(item)
      const [pxl, pyl] = layerPivotAt({ cx: (at.x / 100) * host.width, cy: (at.y / 100) * host.height, bw: node.offsetWidth, bh: node.offsetHeight, pivot: layerPivot(item) })
      const cx = host.left + pxl
      const cy = host.top + pyl
      const turnedBy = this._groupOf(item)?.rotation ?? 0
      const angleAt = (ev) => Math.atan2(ev.clientY - cy, ev.clientX - cx) * 180 / Math.PI
      const grabbed = angleAt(e) - at.rotation

      const onMove = (ev) => {
        let deg = angleAt(ev) - grabbed
        if (ev.shiftKey) deg = Math.round(deg / 15) * 15
        // Keep it in -180..180 so the saved value stays readable and the slider agrees with it.
        item.rotation = Math.round(((deg - turnedBy + 540) % 360 - 180) * 10) / 10
        node.style.transform = this._transform(item)
        this._syncChrome(item)
      }
      const onUp = () => {
        window.removeEventListener('pointermove', onMove)
        window.removeEventListener('pointerup', onUp)
        this._dragNode = null
        this._emit(item)
      }
      window.addEventListener('pointermove', onMove)
      window.addEventListener('pointerup', onUp)
      try { handle.setPointerCapture(e.pointerId) } catch (_) { /* synthetic pointers */ }
    })
  }

  /**
   * Draw the layer's crop and its circle mask on its live node (layer-crop.js). The box becomes the part that is
   * left: its height here, its width from the picture's own shape once it has decoded (or the layer's own width).
   * A circle is always round (Bart 11-30: "circle mask should be always 1:1"): the largest circle in the box.
   */
  _applyCrop(item, node = this._nodeEl(item)) {
    if (!node || !croppable(item)) return
    const amb = node.querySelector(':scope > .art-ambient')
    const img = amb?.querySelector(':scope > img')
    if (!img) return
    const w = this._widthPct(item)
    const crop = normalizeCrop(item.crop)
    node.style.height = `${this._heightPct(item)}%`
    applyCropToImg(img, crop, { stretched: w !== null })
    amb.style.clipPath = item.mask_shape === 'circle' ? 'circle(closest-side at 50% 50%)' : ''
    if (!crop || w !== null) {
      node.style.aspectRatio = ''
      node.style.width = w === null ? 'max-content' : `${w}%`
      this._syncChrome(item)
      return
    }
    const fit = () => {
      if (!img.naturalWidth || !img.naturalHeight) return
      const { fx, fy } = cropFactors(item.crop)
      node.style.width = 'auto'
      node.style.aspectRatio = `${img.naturalWidth * fx} / ${img.naturalHeight * fy}`
      this._syncChrome(item)
    }
    if (img.complete && img.naturalWidth) fit()
    else img.addEventListener('load', fit, { once: true })
  }

  /** Back to the whole picture, with the picture where it was (the Mask tab's Reset). */
  resetCrop(assetId) {
    const item = this._layers.find(l => String(l.asset_id) === String(assetId))
    const node = item && this._nodeEl(item)
    if (!item || !node || !item.crop) return
    this._moveCrop(item, node, null)
    this._emitCrop(item)
  }

  /** Set a new crop and keep the rest of the picture in place: x/y move by the shift of the box's middle. */
  _moveCrop(item, node, crop) {
    const hostRect = this.host.getBoundingClientRect()
    const k = (hostRect.width / (this.host.offsetWidth || hostRect.width || 1)) || 1   // a zoomed editor
    const { fx, fy } = this._cropF(item)
    const W = (node.offsetWidth / fx) * k
    const H = (node.offsetHeight / fy) * k
    const shift = centreShift(item.crop, crop)
    const s = toScreen(shift.dx * W, shift.dy * H, { rotation: this._disp(item).rotation, flipX: item.flip_x, flipY: item.flip_y })
    item.crop = normalizeCrop(crop)
    // The shift is on screen: a member of a turned or grown group moves by it in the group's own frame.
    const [lx, ly] = localDelta(hostRect.width ? (s.x / hostRect.width) * 100 : 0, hostRect.height ? (s.y / hostRect.height) * 100 : 0, this._groupOf(item), hostRect.width, hostRect.height)
    item.x += lx
    item.y += ly
    this._place(node, item)
    this._applyCrop(item, node)
  }

  /**
   * A middle handle crops its side. The hand's move is turned back into the picture's own axes, so a turned or
   * mirrored picture crops the side the handle sits on. The whole picture shows faintly while the handle is held.
   */
  _wireCrop(item, node, handle, side) {
    handle.addEventListener('pointerdown', (e) => {
      e.stopPropagation()
      e.preventDefault()
      if (item.locked) return
      this.select(artObjId(item.asset_id))
      this._dragNode = node
      node.style.transform = this._transform(item)   // drop any parallax offset first
      const start = item.crop
      const sx = item.x
      const sy = item.y
      const hostRect = this.host.getBoundingClientRect()
      const k = (hostRect.width / (this.host.offsetWidth || hostRect.width || 1)) || 1
      const f0 = this._cropF(item)
      const W = (node.offsetWidth / f0.fx) * k || 1
      const H = (node.offsetHeight / f0.fy) * k || 1
      const turn = { rotation: this._disp(item).rotation, flipX: item.flip_x, flipY: item.flip_y }
      const chrome = this._chromeEl(item)
      const ghost = document.createElement('div')
      ghost.dataset.cropGhost = '1'
      ghost.style.cssText = ghostCss(start, item.url)
      chrome?.prepend(ghost)

      const onMove = (ev) => {
        const d = fromScreen(ev.clientX - e.clientX, ev.clientY - e.clientY, turn)
        const r = dragSide(start, side, d.dx / W, d.dy / H)
        const s = toScreen(r.shift.dx * W, r.shift.dy * H, turn)
        item.crop = r.crop
        const [lx, ly] = localDelta(hostRect.width ? (s.x / hostRect.width) * 100 : 0, hostRect.height ? (s.y / hostRect.height) * 100 : 0, this._groupOf(item), hostRect.width, hostRect.height)
        item.x = sx + lx
        item.y = sy + ly
        this._place(node, item)
        this._applyCrop(item, node)
        ghost.style.cssText = ghostCss(item.crop, item.url)
        this._syncChrome(item)
      }
      const onUp = () => {
        window.removeEventListener('pointermove', onMove)
        window.removeEventListener('pointerup', onUp)
        ghost.remove()
        this._dragNode = null
        if (!sameCrop(start, item.crop)) this._emitCrop(item)
      }
      window.addEventListener('pointermove', onMove)
      window.addEventListener('pointerup', onUp)
      try { handle.setPointerCapture(e.pointerId) } catch (_) { /* synthetic pointers */ }
    })
  }

  /** Save a crop with the place that keeps the picture still: one save, one undo step. */
  _emitCrop(item) {
    this._occlude(item)
    if (item.anchor === 'map' && this._projector) {
      const ll = this._projector.unproject(item.x, item.y)
      if (ll) { item.lng = ll.lng; item.lat = ll.lat }
    }
    this.onChange?.(item.asset_id, {
      crop: item.crop,
      x: Math.round(item.x * 100) / 100,
      y: Math.round(item.y * 100) / 100,
      lng: item.anchor === 'map' && Number.isFinite(item.lng) ? item.lng : null,
      lat: item.anchor === 'map' && Number.isFinite(item.lat) ? item.lat : null,
    })
  }

  _emit(item) {
    // The end of every drag, resize and turn: the fit ghost goes, the mask is built for the new spot.
    this.host.querySelector(':scope > [data-fit-ghost]')?.remove()
    this._occlude(item)
    if (item.anchor === 'map' && this._projector) {
      const ll = this._projector.unproject(item.x, item.y)
      if (ll) { item.lng = ll.lng; item.lat = ll.lat }
    }

    this.onChange?.(item.asset_id, {
      x: Math.round(item.x * 100) / 100,
      y: Math.round(item.y * 100) / 100,
      scale: Math.round(item.scale * 1000) / 1000,
      // ROTATION BELONGS HERE. The rotate handle turns the node and updates item.rotation, but
      // this payload carried only x/y/scale — so the angle never reached the server, and the next
      // render put the layer back flat. It looked like the handle "didn't register"; in fact it
      // worked perfectly and nothing was listening.
      rotation: Math.round((item.rotation || 0) * 10) / 10,
      // The point it turns about, once moved (art-groups.js); a layer never given one sends none.
      ...(Number.isFinite(item.pivot_x) && Number.isFinite(item.pivot_y) ? { pivot_x: item.pivot_x, pivot_y: item.pivot_y } : {}),
      anchor: item.anchor,
      lng: Number.isFinite(item.lng) ? item.lng : null,
      lat: Number.isFinite(item.lat) ? item.lat : null,
      // A pinned drawing's map view (isGeo), so its size keeps following the map after a reload.
      ...(item.anchor === 'map' && isGeo(item) ? { geo: item.geo } : {}),
    })
    // The timeline records a canvas move as a keyframe when the property is animated.
    window.dispatchEvent(new CustomEvent('scene-object-edited', {
      detail: { target: `art:${item.asset_id}`, values: { x: item.x, y: item.y, scale: item.scale, rotation: item.rotation || 0 } },
    }))
  }
}
