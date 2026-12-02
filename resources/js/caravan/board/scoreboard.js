/**
 * The class board's standings, scoreboard style, under the map: a row per team (flag token, family,
 * where it is, silver, hearts, provisions, and a key that lets the team in again on another
 * tablet), furthest along first, read down three columns. The route
 * is six times wider than it is tall, so the map takes the full width and the list the band below.
 * Rows are kept and moved, not rebuilt, and slide to their new place when the order changes. Sized
 * from the board's height (cqh) so the numbers read from the back of the class at 720 and 1080.
 */
import { t } from '../../i18n.js'
import { el } from '../../scene/dom.js'
import { familyOf, flagToken } from './flags.js'
import { heroIcon } from './icons.js'
import { liveOrder } from './standings.js'
import { button } from './lobby.js'

export const COLUMNS = 3
/** One row's height, in cqh of the board. */
export const ROW_CQH = 6.4
const SLIDE_MS = 400

// A team on the road shows the stop it is on, like everyone else (fix round 1: "Volga", not "On the road").
const STATUS = {
  caught: () => t('Caught'),
  finished: () => t('Finished'),
}

const VALUES = [['silver', () => t('Silver')], ['health', () => t('Health')], ['provisions', () => t('Provisions')]]

export class Scoreboard {
  /** @param {HTMLElement} host  @param {object[]} stops  @param {{onRelease: (flag: string) => void}} opts */
  constructor (host, stops, { onRelease }) {
    this.stops = stops
    this._onRelease = onRelease
    this._rows = new Map()
    this.root = el('ol', 'grid shrink-0 grid-flow-col gap-x-6 border-t border-panel-hairline px-4')
    this.root.style.fontSize = 'clamp(14px, 2.5cqh, 30px)'
    this.root.style.gridTemplateColumns = `repeat(${COLUMNS}, minmax(0, 1fr))`
    this.root.setAttribute('aria-label', t('Teams'))
    host.appendChild(this.root)
  }

  update (state) {
    const before = new Map([...this._rows].map(([flag, row]) => [flag, row.getBoundingClientRect()]))
    const order = liveOrder(state.teams || [])
    const keep = new Set(order.map(team => team.flag))
    for (const [flag, row] of this._rows) {
      if (!keep.has(flag)) { row.remove(); this._rows.delete(flag) }
    }
    const rows = Math.max(1, Math.ceil(order.length / COLUMNS))
    this.root.style.gridTemplateRows = `repeat(${rows}, ${ROW_CQH}cqh)`
    order.forEach((team) => {
      const row = this._rows.get(team.flag) ?? this._row(team.flag)
      this._fill(row, team)
      this.root.appendChild(row)   // appending in order moves a kept row into its place
    })
    this._slide(before)
  }

  _row (flag) {
    const row = el('li', 'flex min-h-0 min-w-0 items-center gap-3 border-b border-panel-hairline')
    row.dataset.scoreRow = flag
    const name = el('div', 'flex min-w-0 flex-1 flex-col leading-tight')
    name.append(el('span', 'truncate font-semibold', familyOf(flag)), el('span', 'truncate text-[length:max(14px,0.8em)] text-panel-hint'))
    row.append(flagToken(flag, 'h-[1.9em] w-[1.9em] border-base-content'), name)
    for (const [key, label] of VALUES) {
      const cell = el('span', 'flex w-[2.9em] shrink-0 items-center justify-end gap-1')
      cell.setAttribute('aria-label', label())
      const icon = heroIcon(key, 'h-[0.85em] w-[0.85em] text-panel-label')
      const n = el('span', 'text-[1.1em] font-semibold tabular-nums')
      n.dataset.value = key
      cell.append(icon, n)
      row.appendChild(cell)
    }
    const key = button('', 'btn-ghost btn-circle btn-sm shrink-0 text-panel-label', 'release', () => this._onRelease(flag))
    key.dataset.flag = flag
    key.setAttribute('aria-label', t('Let this team join again on another tablet'))
    key.title = key.getAttribute('aria-label')
    key.appendChild(heroIcon('key', 'h-5 w-5'))
    row.appendChild(key)
    this._rows.set(flag, row)
    return row
  }

  _fill (row, team) {
    row.querySelector('.text-panel-hint').textContent = this._where(team)
    for (const [key] of VALUES) {
      row.querySelector(`[data-value="${key}"]`).textContent = String(Number(team[key]) || 0)
    }
    row.classList.toggle('opacity-60', team.status === 'caught')
  }

  _where (team) {
    if (STATUS[team.status]) return STATUS[team.status]()
    return this.stops[team.stop]?.name ?? ''
  }

  /** FLIP: a row that changed place starts where it was and slides to where it is. */
  _slide (before) {
    for (const [flag, row] of this._rows) {
      const was = before.get(flag)
      if (!was) continue
      const now = row.getBoundingClientRect()
      const dx = was.left - now.left
      const dy = was.top - now.top
      if (!dx && !dy) continue
      row.animate?.([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'translate(0, 0)' }], { duration: SLIDE_MS, easing: 'cubic-bezier(0.22, 0.8, 0.24, 1)' })
    }
  }
}
