/**
 * The class board's team cards under the map, Kahoot style (B3): one card per team in the ranking's order,
 * five across, so fifteen fit a 16:9 screen in three rows. A card: the place, the flag, the team's name
 * (largest) with its family under it, the city it is in, its seal count, in the lay phase a check once it
 * has laid, and the key that lets the team in again on another tablet. Tapping a typed name offers Reset
 * name. Cards are kept and moved, not rebuilt, and slide to their new place when the order changes. Sized
 * from the board's height (cqh), so they read from the back of the class at 720 and 1080.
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
    this.root = el('ol', 'grid shrink-0 gap-[1cqh] border-t border-panel-hairline p-[1.2cqh]')
    this.root.style.fontSize = 'clamp(13px, 2.1cqh, 26px)'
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
    const node = el('li', 'relative flex min-h-0 min-w-0 flex-col gap-[0.25em] rounded-box border border-panel-hairline bg-base-200 p-[0.55em] leading-tight')
    node.dataset.card = flag
    node.dataset.scoreRow = flag   // the scoreboard's hook, kept for older tests
    const head = el('div', 'flex min-w-0 items-center gap-[0.4em]')
    const rank = el('span', 'w-[1.3em] shrink-0 text-center text-[1.2em] font-bold tabular-nums text-panel-label')
    // The name opens Reset name when the players typed one (the teacher's answer to a rude name).
    const who = el('button', 'flex min-w-0 flex-1 flex-col items-start text-left')
    who.type = 'button'
    const name = el('span', 'w-full truncate text-[1.35em] font-bold')
    const family = el('span', 'w-full truncate text-[length:max(13px,0.8em)] text-panel-hint')
    who.append(name, family)
    who.addEventListener('click', () => { if (this._named(flag)) offerReset(node, () => this._onResetName(flag)) })
    const key = button('', 'btn-ghost btn-circle btn-sm shrink-0 text-panel-label', 'release', () => this._onRelease(flag))
    key.dataset.flag = flag
    key.setAttribute('aria-label', t('Let this team join again on another tablet'))
    key.title = key.getAttribute('aria-label')
    key.appendChild(heroIcon('key', 'h-5 w-5'))
    head.append(rank, flagToken(flag, 'h-[2.2em] w-[2.2em] border-base-content'), who, key)

    const status = el('p', 'flex min-w-0 items-center gap-[0.4em]')
    status.dataset.cardStatus = ''
    const stats = el('div', 'mt-auto flex items-center gap-[1em] tabular-nums')
    const seals = el('span', 'flex items-center gap-[0.3em] text-[1.1em] font-semibold')
    seals.dataset.cardSeals = ''
    const sealCountNode = el('span', '')
    seals.append(heroIcon('seal', 'h-[1em] w-[1em] text-panel-label'), sealCountNode)
    // In the lay phase: a check once the team has laid its animal.
    const laid = el('span', 'ml-auto hidden items-center gap-[0.3em] text-[1em] font-semibold text-success')
    laid.dataset.cardLaid = ''
    laid.append(heroIcon('check', 'h-[1.1em] w-[1.1em]'), el('span', '', t('Laid')))
    stats.append(seals, laid)
    node.append(head, status, stats)
    const card = { node, rank, name, family, status, seals, sealCount: sealCountNode, laid, team: null }
    this._cards.set(flag, card)
    return card
  }

  _named (flag) { return !!this._cards.get(flag)?.team?.name }

  _fill (card, team, place, phase) {
    card.team = team
    card.rank.textContent = String(place)
    card.name.textContent = teamName(team)
    // The family line keeps its height when there is no typed name, so every card's lines sit level.
    card.family.textContent = familyOf(team.flag)
    card.family.classList.toggle('invisible', !team.name)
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
