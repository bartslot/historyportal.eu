/**
 * The class board before the game: the QR and the code large, the fifteen merchant flags lighting
 * up as teams pick them on their devices, how many teams are in, and Start.
 */
import QRCode from 'qrcode'
import { t, tn } from '../../i18n.js'
import { el } from '../../scene/dom.js'
import { FLAG_LIST, flagOf, flagPicture } from './flags.js'
import { takenFlags } from '../shared/format.js'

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
  const qr = el('canvas', 'rounded-box bg-white p-2')
  qr.setAttribute('role', 'img')
  qr.setAttribute('aria-label', t('QR code to join the game'))
  // toCanvas writes its own pixel size into the style; the board's size goes on after it.
  const fit = () => Object.assign(qr.style, { width: qrSize, height: 'auto', imageRendering: 'pixelated' })
  QRCode.toCanvas(qr, joinUrl, { width: QR_PX, margin: 1 }).then(fit, () => qr.remove())
  fit()
  const codeText = el('p', 'font-mono font-bold leading-none tracking-[0.2em]', code)
  codeText.style.fontSize = 'clamp(40px, 12cqh, 140px)'
  codeText.dataset.code = ''
  join.append(qr, codeText, joinLine(enterUrl))
  return join
}

export class Lobby {
  /**
   * @param {HTMLElement} host
   * @param {{code: string, joinUrl: string, enterUrl: string, onStart: Function, onSkip: Function}} opts
   *   joinUrl goes in the QR; enterUrl is the page where a tablet types the code
   */
  constructor (host, { code, joinUrl, enterUrl, onStart, onSkip }) {
    this._tiles = new Map()
    this.root = el('div', 'grid h-full min-h-0 grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-[4cqw] p-[4cqh]')

    const join = joinPanel({ code, joinUrl, enterUrl })

    const flags = el('div', 'flex min-h-0 flex-col justify-center gap-[3cqh]')
    const grid = el('div', 'grid grid-cols-5 gap-[1.5cqh]')
    grid.style.fontSize = 'clamp(14px, 2.2cqh, 26px)'
    for (const flag of FLAG_LIST) grid.appendChild(this._tile(flag.id))
    this._count = el('p', 'text-2xl font-semibold')
    this._start = button(t('Start'), 'btn-primary min-w-32', 'start', () => onStart())
    const foot = el('div', 'flex items-center gap-3')
    foot.append(this._count, el('span', 'flex-1'), button(t('Skip the game'), 'btn-ghost', 'skip', () => onSkip()), this._start)
    flags.append(grid, foot)

    this.root.append(join, flags)
    host.appendChild(this.root)
  }

  _tile (id) {
    const f = flagOf(id)
    const tile = el('div', 'flex min-w-0 flex-col items-center gap-1 rounded-box border-2 p-[1cqh] text-center transition')
    tile.dataset.lobbyFlag = id
    const banner = flagPicture(id, 'aspect-[4/5] rounded-sm')
    banner.style.height = '13cqh'
    tile.append(banner, el('span', 'w-full truncate font-semibold', f.family), el('span', 'w-full truncate text-[length:max(14px,0.8em)] text-panel-hint', f.city || ''))
    this._tiles.set(id, tile)
    return tile
  }

  update (state) {
    const taken = takenFlags(state)   // a released flag lights down until its team joins again
    for (const [id, tile] of this._tiles) {
      const on = taken.has(id)
      tile.toggleAttribute('data-taken', on)
      tile.classList.toggle('border-base-content', on)
      tile.classList.toggle('border-panel-hairline', !on)
      tile.classList.toggle('opacity-40', !on)
      tile.classList.toggle('grayscale', !on)
    }
    const n = (state.teams || []).length
    this._count.textContent = tn(':count team|:count teams', n)
    this._start.disabled = n < 1
  }
}
