/**
 * One six-sided bone die thrown over the stage (Bart, 2026-12-02: "we need a way of rolling a dice").
 *
 * The deck's Dice button calls roll(): the die tumbles in a transparent Babylon scene over the picture
 * (dice-world.js, loaded on the first roll only) and lands on a number. No WebGL, a world that will not
 * load, or a reader who asked for less motion: the number comes on its own. The button always gives one.
 *
 * Spec: docs/superpowers/specs/2026-12-02-dice-roll-design.md
 */

export const DIE_SIDES = 6
/** The stage's half height in world units. The die is 1.4 across: a tenth of the stage's height. */
export const VIEW_HALF_H = 7
const CAMERA_FOV = 0.8
const MESH_URL = '/dice/d6.babylon'
const MIDDLE = { x: 0.5, y: 0.5 }

/** A fair 1..6 without the 3D die. */
export const plainRoll = (random = Math.random) => 1 + Math.floor(random() * DIE_SIDES)

/** May the die tumble here? Not without WebGL, not when the reader asked for less motion. */
export function canTumble (win = globalThis) {
  if (win.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false
  try { return !!win.document?.createElement('canvas').getContext('webgl2') } catch { return false }
}

/**
 * Where a throw starts and how it flies, in world units on a stage of halfW x halfH: from near the
 * left or right edge, a little above the table, toward the middle, spinning.
 */
export function throwVectors (halfW, halfH, random = Math.random) {
  const side = random() < 0.5 ? -1 : 1
  const spread = () => random() * 2 - 1
  return {
    position: [side * (halfW - 3.5), 5, spread() * (halfH - 3)],   // inside dice-world.js's fence, 2 in from the edge
    linear: [-side * (9 + random() * 6), -2, spread() * 4],
    angular: [spread() * 14, spread() * 14, spread() * 14],
  }
}

/**
 * The die's canvas over the stage. roll() resolves to { value, x, y } (x, y: where the die lies, as
 * fractions of the stage) or null when a newer throw or clear() took over.
 */
export function mountDice (host, { loadWorld = () => import('./dice-world.js'), tumble = canTumble(), random = Math.random } = {}) {
  const canvas = document.createElement('canvas')
  canvas.dataset.diceCanvas = ''
  canvas.setAttribute('aria-hidden', 'true')
  // Over the picture, under the click-catcher (31) and the UI layer (40: deck, buttons).
  canvas.style.cssText = 'position:absolute; inset:0; width:100%; height:100%; z-index:30; pointer-events:none; display:none;'
  host.appendChild(canvas)

  let world = null      // a promise of the 3D world, made on the first roll
  let turn = 0          // every throw and clear() takes a new turn; an older throw's answer is dropped
  let tumbles = tumble

  const plain = () => ({ value: plainRoll(random), ...MIDDLE })
  const show = (on) => { canvas.style.display = on ? 'block' : 'none' }
  const getWorld = () => (world ??= loadWorld().then(m => m.createDiceWorld(canvas, { meshUrl: MESH_URL, halfH: VIEW_HALF_H, fov: CAMERA_FOV })))

  async function roll () {
    const mine = ++turn
    if (!tumbles) return plain()
    show(true)
    try {
      const w = await getWorld()
      if (mine !== turn) return null
      w.resize()
      w.start()
      const result = await w.throwOne((halfW, halfH) => throwVectors(halfW, halfH, random))
      return mine === turn ? result : null
    } catch (err) {
      if (mine !== turn) return null   // a newer throw removed this die before it settled
      console.warn('[dice] The 3D die failed, so the number shows without it.', err)
      tumbles = false
      world = null
      show(false)
      return plain()
    }
  }

  function clear () {
    turn++
    show(false)
    // A world that failed to load was reported by roll(); there is nothing to clear in it.
    world?.then(w => { w.clear(); w.stop() }, () => {})
  }

  function destroy () {
    clear()
    world?.then(w => w.dispose(), () => {})
    world = null
    canvas.remove()
  }

  return { roll, clear, destroy, canvas }
}
