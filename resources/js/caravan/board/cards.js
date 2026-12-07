/**
 * The class board's team cards under the map, Kahoot style (B3): one card per team in the ranking's order,
 * five across, so fifteen fit a 16:9 screen in three rows. One 44 px row, so the map gets the room (F3):
 * the place, the flag, the name button (44 px at every size, F13 + G4: the team's name, under it its seal count, in the lay phase a
 * check once it has laid, and the city it is in) and the key that lets the team in again on another tablet.
 * The family shows on the flag and as the name's tooltip. Tapping a typed name offers Reset name. Cards are
 * kept and moved, not rebuilt, and slide to their new place when the order changes. Sized from the board's
 * height (cqh).
 */
import { t, tn } from '../../i18n.js'
import { el } from '../../scene/dom.js'
import { icon } from '../shared/icons.js'
import { sealCount } from '../shared/format.js'
import { familyOf, flagToken } from './flags.js'
import { heroIcon } from './icons.js'
import { liveOrder } from './standings.js'
import { statusLine, teamName } from './activity.js'
import { button, offerReset } from './lobby.js'

export const COLUMNS = 5
const SLIDE_MS = 400

/** The status line's icon: a pin for the city, the key for a team waiting for its tablet. */
function statusIcon (kind) {
  if (kind === 'waiting') return heroIcon('key', 'h-[1.1em] w-[1.1em] shrink-0 text-panel-label')
  const glyph = icon('pin', 24)
  glyph.setAttribute('class', 'h-[1.1em] w-[1.1em] shrink-0 text-panel-label')
  return glyph
}

export class TeamCards {
  /**
   * @param {HTMLElement} host
   * @param {{cities: object[], onRelease: (flag: string) => void, onResetName: (flag: string) => void}} opts
   */
  constructor (host, { cities, onRelease, onResetName }) {
    this.cities = cities
    this._onRelease = onRelease
    this._onResetName = onResetName
    this._cards = new Map()
    this.root = el('ol', 'grid shrink-0 gap-[0.9cqh] border-t border-panel-hairline p-[1cqh]')
    this.root.style.fontSize = 'clamp(14px, 1.9cqh, 22px)'
    this.root.style.gridTemplateColumns = `repeat(${COLUMNS}, minmax(0, 1fr))`
    this.root.setAttribute('aria-label', t('Teams'))
    host.appendChild(this.root)
  }

  update (state) {
    const before = new Map([...this._cards].map(([flag, card]) => [flag, card.node.getBoundingClientRect()]))
    const order = liveOrder(state.teams || [])
    const rank = new Map((state.ranking || []).map(r => [r.flag, r.rank]))
    const keep = new Set(order.map(team => team.flag))
    for (const [flag, card] of this._cards) {
      if (!keep.has(flag)) { card.node.remove(); this._cards.delete(flag) }
    }
    order.forEach((team, i) => {
      const card = this._cards.get(team.flag) ?? this._card(team.flag)
      this._fill(card, team, rank.get(team.flag) ?? i + 1, state.phase)
      this.root.appendChild(card.node)   // appending in order moves a kept card into its place
    })
    this._slide(before)
  }

  _card (flag) {
    const node = el('li', 'relative flex min-h-0 min-w-0 items-center gap-[0.4em] rounded-box border border-panel-hairline bg-base-200 px-[0.5em] py-[0.15em] leading-tight')
    node.dataset.card = flag
    node.dataset.scoreRow = flag   // the scoreboard's hook, kept for older tests
    const rank = el('span', 'w-[1.3em] shrink-0 text-center text-[1.15em] font-bold tabular-nums text-panel-label')
    // The name opens Reset name when the players typed one (the teacher's answer to a rude name).
    const who = el('button', 'flex h-11 min-w-0 flex-1 flex-col items-start justify-center overflow-hidden text-left leading-[1.15]')
    who.type = 'button'
    const name = el('span', 'w-full truncate text-[1.1em] font-bold')
    // Under the name: the seals, the laid check, then the city (cut first when the card is narrow).
    const line = el('span', 'flex w-full min-w-0 items-center gap-[0.6em] text-[length:max(13px,0.7em)] tabular-nums')
    const seals = el('span', 'flex shrink-0 items-center gap-[0.25em] font-semibold')
    seals.dataset.cardSeals = ''
    const sealCountNode = el('span', '')
    seals.append(heroIcon('seal', 'h-[1.1em] w-[1.1em] text-panel-label'), sealCountNode)
    const laid = el('span', 'hidden shrink-0 items-center text-success')
    laid.dataset.cardLaid = ''
    laid.title = t('Laid')
    laid.append(heroIcon('check', 'h-[1.2em] w-[1.2em]'), el('span', 'sr-only', t('Laid')))
    const status = el('span', 'flex min-w-0 items-center gap-[0.25em] text-panel-hint')
    status.dataset.cardStatus = ''
    line.append(seals, laid, status)
    who.append(name, line)
    who.addEventListener('click', () => { if (this._named(flag)) offerReset(node, () => this._onResetName(flag)) })
    const key = button('', 'btn-ghost btn-circle btn-sm shrink-0 text-panel-label', 'release', () => this._onRelease(flag))
    key.dataset.flag = flag
    key.setAttribute('aria-label', t('Let this team join again on another tablet'))
    key.title = key.getAttribute('aria-label')
    key.appendChild(heroIcon('key', 'h-5 w-5'))
    node.append(rank, flagToken(flag, 'h-[2em] w-[2em] border-base-content'), who, key)
    const card = { node, rank, who, name, status, seals, sealCount: sealCountNode, laid, team: null }
    this._cards.set(flag, card)
    return card
  }

  _named (flag) { return !!this._cards.get(flag)?.team?.name }

  _fill (card, team, place, phase) {
    card.team = team
    card.rank.textContent = String(place)
    card.name.textContent = teamName(team)
    card.who.title = familyOf(team.flag)
    const status = statusLine(team, this.cities)
    if (card.status.dataset.kind !== status.kind || card.status.lastChild?.textContent !== status.text) {
      card.status.dataset.kind = status.kind
      card.status.replaceChildren(statusIcon(status.kind), el('span', 'min-w-0 truncate', status.text))
    }
    card.sealCount.textContent = String(sealCount(team))
    card.seals.setAttribute('aria-label', tn(':count seal|:count seals', sealCount(team)))
    const laid = phase === 'lay' && !!team.laid
    card.laid.classList.toggle('hidden', !laid)
    card.laid.classList.toggle('flex', laid)
    card.node.classList.toggle('opacity-60', !!team.released)
  }

  /** FLIP: a card that changed place starts where it was and slides to where it is. */
  _slide (before) {
    const still = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    for (const [flag, card] of this._cards) {
      const was = before.get(flag)
      if (!was || still) continue
      const now = card.node.getBoundingClientRect()
      const dx = was.left - now.left
      const dy = was.top - now.top
      if (!dx && !dy) continue
      card.node.animate?.([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'translate(0, 0)' }], { duration: SLIDE_MS, easing: 'cubic-bezier(0.22, 0.8, 0.24, 1)' })
    }
  }
}
