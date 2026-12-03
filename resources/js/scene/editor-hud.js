/**
 * The team's hearts and silver on the editor's stage (config.hud, drawn by TeamHud.js as in the player),
 * at the timeline's playhead (Bart 2026-12-03: "add the hearts to the editor canvas too").
 *
 * Fed like the Choices preview: step3's scene:load puts the hud on window.__objScene and fires
 * `objscene-changed`, which the title screen fires too (nothing on the stage while it is up). The timeline
 * pushes its playhead through window.__teamHud.time. The editor's poll re-fires scene:load every few
 * seconds: an unchanged hud is left alone, so the hearts never jump back under a teacher who scrubbed.
 */
import { TeamHud } from './TeamHud.js'

let view = null
let sceneId = null
let shown = null   // the hud on the stage now, as JSON
let time = 0

function stageView () {
  if (view?.host?.isConnected) return view
  const root = document.getElementById('lesson-canvas-root')
  if (!root) return null
  const host = document.createElement('div')
  host.dataset.editorHud = ''
  // Above the art, the map and the balloons; under the title screen (z-40), the Choices card (z-44) and
  // the scene's edge (z-45). It takes no clicks.
  host.style.cssText = 'position:absolute; inset:0; overflow:hidden; pointer-events:none; z-index:39; display:none;'
  root.appendChild(host)
  view = new TeamHud(host, { scaleOffsets: true })   // a small copy of the class's screen: the corners shrink too
  shown = null
  return view
}

function show (hud) {
  const next = JSON.stringify(hud ?? null)
  if (next === shown && view?.host?.isConnected) return
  if (!hud && !view) return   // a lesson without a hud never gets a host
  const v = stageView()
  if (!v) return
  shown = next
  v.set(hud ?? null)
  v.setTime(time)
}

/** The scene on the stage changed, was loaded again, or the title screen came or went. */
export function syncSceneHud () {
  const scene = window.__objScene
  const id = scene?.sceneId ?? null
  if (id !== sceneId) time = 0
  sceneId = id
  show(window.__stageOnTitle ? null : scene?.hud ?? null)
}

/** The timeline's playhead moved, scrubbed or playing: the hearts the class has at that moment. */
export function setHudTime (t) {
  time = Number.isFinite(t) ? t : 0
  view?.setTime(time)
}

if (typeof window !== 'undefined' && !window.__teamHud) {
  window.__teamHud = { time: setHudTime }
  window.addEventListener('objscene-changed', syncSceneHud)
  // The stage zoomed or the panels moved: the hud scales with the stage's width.
  window.addEventListener('resize', () => view?.setTime(time))
}
