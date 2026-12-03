/**
 * The class board before the game, Kahoot style (B61): a top bar with where to join, the code very
 * large and the QR beside it; below it only the teams that joined, each a tile that pops in (its flag,
 * its name, its family small); how many teams, Skip the game and Start. Tapping a tile with a typed
 * name offers Reset name (the teacher's answer to a rude one). Also the join panel the top bar opens
 * during play, and the small Reset name offer the team cards use too.
 */
import QRCode from 'qrcode'
import { t, tn } from '../../i18n.js'
import { el } from '../../scene/dom.js'
import { familyOf, flagToken } from './flags.js'
import { teamName } from './activity.js'
import { RULES, takenFlags } from '../shared/format.js'

const QR_PX = 512

/**
 * A DaisyUI button with its Playwright hook `data-action` when it has one: 44 px, or 32 px with
 * btn-sm (DaisyUI's default is 40, a third size the board does not use).
 */
export function button (label, cls, action, onClick) {
  const b = el('button', `btn shadow-none ${cls}`, label)
  b.type = 'button'
  if (!/\bbtn-sm\b/.test(cls)) { b.style.setProperty('--size', '44px'); b.style.setProperty('--fontsize', '1rem') }
  if (action) b.dataset.action = action
  b.addEventListener('click', onClick)
  return b
}

/** "Or go to example.com/caravan and type the code", the address in bold, large enough for the back row. */
function joinLine (enterUrl) {
  const mark = '\u0000'
  const [before, after = ''] = t('Or go to :url and type the code', { url: mark }).split(mark)
  const line = el('p', 'max-w-full font-semibold leading-snug text-panel-label')
  line.style.fontSize = 'clamp(28px, 4.4cqh, 44px)'
  line.append(document.createTextNode(before), el('strong', 'whitespace-nowrap text-base-content', String(enterUrl).replace(/^https?:\/\//, '')), document.createTextNode(after))
  return line
}

/**
 * How to join: the QR (joinUrl), the code large, and the line with the enter page's address. The
 * lobby's left column, and the code panel the top bar opens during play (late groups, a released
 * team's new tablet). `qrSize` is a CSS length.
 */
export function joinPanel ({ code, joinUrl, enterUrl, qrSize = 'min(54cqh, 32cqw)' }) {
  const join = el('div', 'flex min-h-0 flex-col items-center justify-center gap-[2cqh] text-center')
  join.append(qrCode(joinUrl, qrSize), codeText(code, 'clamp(40px, 12cqh, 140px)'), joinLine(enterUrl))
  return join
}

/** The QR a tablet scans (joinUrl), `size` a CSS length. */
function qrCode (joinUrl, size) {
  const qr = el('canvas', 'shrink-0 rounded-box bg-white p-2')
  qr.setAttribute('role', 'img')
  qr.setAttribute('aria-label', t('QR code to join the game'))
  // toCanvas writes its own pixel size into the style; the board's size goes on after it.
  const fit = () => Object.assign(qr.style, { width: size, height: 'auto', imageRendering: 'pixelated' })
  QRCode.toCanvas(qr, joinUrl, { width: QR_PX, margin: 1 }).then(fit, () => qr.remove())
  fit()
  return qr
}

function codeText (code, fontSize) {
  const text = el('p', 'font-mono font-bold leading-none tracking-[0.2em]', code)
  text.style.fontSize = fontSize
  text.dataset.code = ''
  return text
}

/** The one open Reset name offer: a tap elsewhere or Escape closes it. */
let offer = null
function closeOffer () {
  if (!offer) return
  offer.box.remove()
  document.removeEventListener('pointerdown', offer.outside)
  document.removeEventListener('keydown', offer.escape)
  offer = null
}

/**
 * "Reset name" over `anchor` (positioned relative; over it, so the bottom row is not clipped): a tap on it calls `onReset`. A second tap on the
 * same anchor closes it.
 */
export function offerReset (anchor, onReset) {
  const again = offer?.anchor === anchor
  closeOffer()
  if (again) return
  const box = el('div', 'absolute left-1/2 top-1/2 z-30 -translate-x-1/2 -translate-y-1/2 rounded-box border border-panel-hairline bg-base-200 p-2')
  box.setAttribute('role', 'menu')
  const reset = button(t('Reset name'), 'btn-primary whitespace-nowrap', 'reset-name', () => { closeOffer(); onReset() })
  reset.setAttribute('role', 'menuitem')
  box.appendChild(reset)
  anchor.appendChild(box)
  offer = {
    anchor,
    box,
    outside: (e) => { if (!anchor.contains(e.target)) closeOffer() },
    escape: (e) => { if (e.key === 'Escape') closeOffer() },
  }
  document.addEventListener('pointerdown', offer.outside)
  document.addEventListener('keydown', offer.escape)
  reset.focus({ preventScroll: true })
}

export class Lobby {
  /**
   * @param {HTMLElement} host
   * @param {{code: string, joinUrl: string, enterUrl: string, onStart: Function, onSkip: Function, onResetName: (flag: string) => void}} opts
   *   joinUrl goes in the QR; enterUrl is the page where a tablet types the code
   */
  constructor (host, { code, joinUrl, enterUrl, onStart, onSkip, onResetName }) {
    this._tiles = new Map()
    this._onResetName = onResetName
    this._still = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    this.root = el('div', 'flex h-full min-h-0 flex-col')

    // Where to join, the code, the QR: one band across the top, readable from the back row.
    const top = el('header', 'flex shrink-0 items-center justify-center gap-[4cqw] border-b border-panel-hairline bg-base-200 px-[4cqw] py-[2.5cqh]')
    const where = el('p', 'min-w-0 font-semibold leading-snug text-panel-label')
    where.style.fontSize = 'clamp(22px, 4cqh, 44px)'
    const mark = '\u0000'
    const [before, after = ''] = t('Join at :url', { url: mark }).split(mark)
    where.append(document.createTextNode(before), el('strong', 'whitespace-nowrap text-base-content', String(enterUrl).replace(/^https?:\/\//, '')), document.createTextNode(after))
    top.append(where, codeText(code, 'clamp(48px, 15cqh, 170px)'), qrCode(joinUrl, 'min(24cqh, 22cqw)'))

    // F9: the whole game in three lines, so the class knows what Start leads to.
    const rules = el('ol', 'flex shrink-0 flex-wrap justify-center gap-x-[3cqw] gap-y-1 px-[4cqw] pt-[2cqh] font-semibold')
    rules.style.fontSize = 'clamp(16px, 2.6cqh, 30px)'
    rules.dataset.rules = ''
    RULES.forEach((line, i) => {
      const li = el('li', 'flex items-baseline gap-[0.4em]')
      li.append(el('span', 'tabular-nums text-panel-label', `${i + 1}`), el('span', '', t(line)))
      rules.appendChild(li)
    })

    this._grid = el('div', 'grid min-h-0 flex-1 auto-rows-min content-center gap-[1.6cqh] overflow-clip px-[4cqw] py-[3cqh]')
    this._grid.style.gridTemplateColumns = 'repeat(5, minmax(0, 1fr))'
    this._grid.style.fontSize = 'clamp(16px, 2.8cqh, 32px)'
    this._empty = el('p', 'col-span-5 text-center text-panel-hint', t('Waiting for teams'))
    this._grid.appendChild(this._empty)

    this._count = el('p', 'text-2xl font-semibold')
    this._start = button(t('Start'), 'btn-primary min-w-32', 'start', () => onStart())
    const foot = el('div', 'flex shrink-0 items-center gap-3 border-t border-panel-hairline px-[4cqw] py-[2cqh]')
    foot.append(this._count, el('span', 'flex-1'), button(t('Skip the game'), 'btn-ghost', 'skip', () => onSkip()), this._start)

    this.root.append(top, rules, this._grid, foot)
    host.appendChild(this.root)
  }

  /** A joined team: its flag, its name large, its family small. Pops in, unless motion is reduced. */
  _tile (team) {
    const wrap = el('div', 'relative min-w-0')
    wrap.dataset.tile = team.flag
    wrap.dataset.lobbyFlag = team.flag   // the lobby's older hook
    const face = el('button', 'flex w-full min-w-0 items-center gap-[0.6em] rounded-box border-2 border-base-content bg-base-200 p-[0.5em] text-left')
    face.type = 'button'
    const name = el('span', 'w-full truncate font-bold')
    const family = el('span', 'w-full truncate text-[length:max(14px,0.7em)] text-panel-hint')
    const words = el('span', 'flex min-w-0 flex-1 flex-col leading-tight')
    words.append(name, family)
    face.append(flagToken(team.flag, 'h-[2.4em] w-[2.4em] border-base-content'), words)
    face.addEventListener('click', () => { if (this._tiles.get(team.flag)?.team?.name) offerReset(wrap, () => this._onResetName(team.flag)) })
    wrap.appendChild(face)
    if (!this._still) wrap.animate?.([{ scale: '0.6', opacity: 0 }, { scale: '1', opacity: 1 }], { duration: 200, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' })
    const tile = { wrap, name, family, team }
    this._tiles.set(team.flag, tile)
    return tile
  }

  update (state) {
    const teams = state.teams || []
    const taken = takenFlags(state)   // a released flag lights down until its team joins again
    const here = new Set(teams.map(tm => tm.flag))
    for (const [flag, tile] of this._tiles) {
      if (!here.has(flag)) { tile.wrap.remove(); this._tiles.delete(flag) }
    }
    for (const team of teams) {
      const tile = this._tiles.get(team.flag) ?? this._tile(team)
      tile.team = team
      tile.name.textContent = teamName(team)
      tile.family.textContent = team.name ? familyOf(team.flag) : ''
      tile.family.classList.toggle('hidden', !team.name)
      tile.wrap.toggleAttribute('data-taken', taken.has(team.flag))
      if (!tile.wrap.isConnected) this._grid.appendChild(tile.wrap)
    }
    this._empty.classList.toggle('hidden', teams.length > 0)
    this._count.textContent = tn(':count team|:count teams', teams.length)
    this._start.disabled = teams.length < 1
  }
}
