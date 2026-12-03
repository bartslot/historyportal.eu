import { t } from '../i18n.js'

/**
 * A team's health and silver over the stage, as Bart drew it (Figma LearningPortal_2D_assets,
 * node 1006:42): a row of hearts top right, a round silver badge bottom right above the timeline.
 *
 * A scene turns it on with `config.hud` = { health?, max?, silver?, steps?: [{ at, health?, silver? }] };
 * `at` is seconds on the scene's voice, so a heart empties on the word that costs it. A scene that
 * only explains a health rule leaves silver out, and the badge stays away.
 * Sizes are the design's, measured on its 1023 px wide player; a narrower stage scales them down.
 */

const FRAME_W = 1023
const MIN_SCALE = 0.6
const HEART = { w: 26, h: 27, step: 32, top: 46, right: 63 }
const BADGE = { size: 122, ring: 5, right: 57, bottom: 105, coinsTop: 13, coinsW: 52, coinsH: 60, textTop: 75, font: 23 }
const ASSET = '/images/hud/'

const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n))
const num = (v) => (Number.isFinite(v) ? v : null)

/** The hud a scene shows at `time` seconds: its values with every step reached so far applied. */
export function hudAt (hud, time) {
  if (!hud || typeof hud !== 'object') return null
  const max = Number.isFinite(hud.max) && hud.max > 0 ? hud.max : 5
  const reached = (Array.isArray(hud.steps) ? hud.steps : [])
    .filter(s => Number.isFinite(s?.at) && s.at <= time)
    .sort((a, b) => a.at - b.at)
  const state = reached.reduce((acc, s) => ({
    health: num(s.health) ?? acc.health,
    silver: num(s.silver) ?? acc.silver,
  }), { health: num(hud.health), silver: num(hud.silver) })
  if (state.health === null && state.silver === null) return null

  return {
    health: state.health === null ? null : clamp(Math.round(state.health), 0, max),
    max,
    silver: state.silver === null ? null : Math.max(0, Math.round(state.silver)),
  }
}

export class TeamHud {
  /**
   * opts.scaleOffsets: the corner distances shrink with the hud too. The editor's stage is a small copy of
   * the class's screen, where fixed distances pushed the hearts down onto the scene's text boxes.
   */
  constructor (host, { scaleOffsets = false } = {}) {
    this.host = host
    this._scaleOffsets = scaleOffsets
    this._hud = null
    this._key = ''
  }

  /** The scene's hud, or null for a scene without one. */
  set (hud) {
    this._hud = hud && typeof hud === 'object' ? hud : null
    this._key = ''
    this.setTime(0)
  }

  /** Called on the voice's clock; redraws only when a number changed. */
  setTime (time) {
    if (!this.host) return
    const state = hudAt(this._hud, time)
    if (!state) {
      this.host.replaceChildren()
      this.host.style.display = 'none'
      return
    }
    this.host.style.display = ''
    const key = `${state.health}/${state.max}/${state.silver}`
    if (key !== this._key) {
      this._key = key
      this._draw(state)
    }
    this._scale()
  }

  _draw ({ health, max, silver }) {
    this.host.replaceChildren(
      ...(health === null ? [] : [this._hearts(health, max)]),
      ...(silver === null ? [] : [this._badge(silver)]),
    )
  }

  _hearts (health, max) {
    const hearts = document.createElement('div')
    hearts.dataset.hudHearts = ''
    hearts.setAttribute('role', 'img')
    hearts.setAttribute('aria-label', `${t('Health')} ${health}/${max}`)
    hearts.style.cssText = `position:absolute; top:${HEART.top}px; right:${HEART.right}px; display:flex; gap:${HEART.step - HEART.w}px; transform-origin:top right;`
    for (let i = 0; i < max; i++) {
      const state = i < health ? 'full' : 'empty'
      const img = document.createElement('img')
      img.src = `${ASSET}heart-${state}.svg`
      img.alt = ''
      img.dataset.heart = state
      img.width = HEART.w
      img.height = HEART.h
      img.style.cssText = `display:block; width:${HEART.w}px; height:${HEART.h}px;`
      hearts.append(img)
    }
    return hearts
  }

  _badge (silver) {
    const badge = document.createElement('div')
    badge.dataset.hudSilver = ''
    badge.setAttribute('role', 'img')
    badge.setAttribute('aria-label', `${t('Silver')} ${silver}`)
    badge.style.cssText = `position:absolute; right:${BADGE.right}px; bottom:${BADGE.bottom}px; width:${BADGE.size}px; height:${BADGE.size}px; box-sizing:border-box; border:${BADGE.ring}px solid #fff; border-radius:50%; background:rgba(0,0,0,0.58); transform-origin:bottom right;`
    const coins = document.createElement('img')
    coins.src = `${ASSET}coins.svg`
    coins.alt = ''
    coins.style.cssText = `position:absolute; top:${BADGE.coinsTop}px; left:50%; width:${BADGE.coinsW}px; height:${BADGE.coinsH}px; transform:translateX(-50%);`
    const amount = document.createElement('span')
    amount.dataset.silver = ''
    amount.textContent = String(silver)
    amount.style.cssText = `position:absolute; top:${BADGE.textTop}px; left:0; right:0; text-align:center; font-family:var(--font-sans); font-weight:900; font-size:${BADGE.font}px; line-height:1; color:#fff;`
    badge.append(coins, amount)
    return badge
  }

  /** The design's px on its 1023 px player; a phone gets the same layout, smaller. */
  _scale () {
    const w = this.host.clientWidth
    const s = w > 0 ? clamp(w / FRAME_W, MIN_SCALE, 1) : 1
    for (const el of this.host.children) el.style.scale = String(s)
    const k = this._scaleOffsets ? s : 1
    const hearts = this.host.querySelector('[data-hud-hearts]')
    if (hearts) Object.assign(hearts.style, { top: `${HEART.top * k}px`, right: `${HEART.right * k}px` })
    const badge = this.host.querySelector('[data-hud-silver]')
    if (badge) Object.assign(badge.style, { right: `${BADGE.right * k}px`, bottom: `${BADGE.bottom * k}px` })
  }
}
