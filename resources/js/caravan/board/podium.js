/**
 * The end of the game: the top three on steps (second, first, third), everyone else in a list
 * below, and Continue lesson. Places come from ranked(): score, then health.
 */
import { t } from '../../i18n.js'
import { el } from '../../scene/dom.js'
import { familyOf, flagToken } from './flags.js'
import { heroIcon } from './icons.js'
import { ranked } from './standings.js'
import { button } from './lobby.js'

/** Step height and token size per place, in cqh of the board. */
const STEP = { 1: { step: 26, token: 15 }, 2: { step: 18, token: 12 }, 3: { step: 12, token: 12 } }

const worth = (team) => String(Number(team.score ?? team.silver) || 0)

function silver (team, cls) {
  const s = el('span', `inline-flex items-center gap-1 font-semibold tabular-nums ${cls}`)
  s.append(heroIcon('silver', 'h-[1em] w-[1em]'), document.createTextNode(worth(team)))
  s.setAttribute('aria-label', t(':count silver', { count: worth(team) }))
  return s
}

function step ({ team, place }) {
  const size = STEP[place] ?? STEP[3]
  const col = el('div', 'flex w-[22cqw] min-w-0 flex-col items-center gap-[1cqh]')
  const token = flagToken(team.flag, 'border-base-content')
  token.style.width = token.style.height = `${size.token}cqh`
  const block = el('div', 'flex w-full items-start justify-center rounded-t-box border border-b-0 border-panel-hairline bg-base-200 pt-[1cqh] font-bold')
  block.style.height = `${size.step}cqh`
  block.style.fontSize = 'clamp(28px, 7cqh, 80px)'
  block.textContent = String(place)
  col.append(token, el('p', 'w-full truncate text-center text-xl font-semibold', familyOf(team.flag)), silver(team, 'text-xl'), block)
  return col
}

export function renderPodium (state, { onContinue }) {
  const rows = ranked(state.teams || [])
  const root = el('div', 'flex h-full min-h-0 flex-col items-center justify-end gap-[3cqh] p-[4cqh]')
  root.dataset.podium = ''

  const steps = el('div', 'flex items-end justify-center gap-[1.5cqw]')
  const top = rows.slice(0, 3)
  for (const row of [top[1], top[0], top[2]].filter(Boolean)) steps.appendChild(step(row))

  const rest = el('ol', 'grid w-full max-w-6xl grid-cols-3 gap-x-6 gap-y-1')
  for (const { team, place } of rows.slice(3)) {
    const li = el('li', 'flex h-11 min-w-0 items-center gap-3 border-b border-panel-hairline text-lg')
    li.append(el('span', 'w-8 text-right font-semibold tabular-nums text-panel-hint', String(place)),
      flagToken(team.flag, 'h-8 w-8 border-base-content'),
      el('span', 'min-w-0 flex-1 truncate font-semibold', familyOf(team.flag)),
      silver(team, ''))
    rest.appendChild(li)
  }

  const go = button(t('Continue the lesson'), 'btn-primary min-w-48', 'continue', () => onContinue())

  root.append(steps)
  if (rows.length > 3) root.append(rest)
  root.append(go)
  return root
}
