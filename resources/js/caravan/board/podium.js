/**
 * The end of the game: the top three on steps (second, first, third), everyone else in a list
 * below, and Continue lesson. Places come from ranked() (shared places()); equal places stand on
 * equal steps. The steps take the height the list and the button leave (fix round 1: at 1280x720
 * with fifteen teams the list covered them), capped at the sizes they have on an empty screen.
 * Every team shows where it got to: the ranking counts the road first, so 30 silver at Tana sits
 * below 27 silver at the Volga, and the class needs to see why.
 */
import { t } from '../../i18n.js'
import { el } from '../../scene/dom.js'
import { familyOf, flagToken } from './flags.js'
import { teamName } from './activity.js'
import { heroIcon } from './icons.js'
import { ranked } from './standings.js'
import { button } from './lobby.js'

/** Step height and token size per place: a share of the steps' column, at most this many cqh. */
const STEP = {
  1: { step: 'min(42%, 26cqh)', token: 'min(30%, 15cqh)' },
  2: { step: 'min(30%, 18cqh)', token: 'min(25%, 12cqh)' },
  3: { step: 'min(20%, 12cqh)', token: 'min(25%, 12cqh)' },
}

const worth = (team) => String(Number(team.score ?? team.silver) || 0)

function silver (team, cls) {
  const s = el('span', `inline-flex items-center gap-1 font-semibold tabular-nums ${cls}`)
  s.append(heroIcon('silver', 'h-[1em] w-[1em]'), document.createTextNode(worth(team)))
  s.setAttribute('aria-label', t(':count silver', { count: worth(team) }))
  return s
}

/** Where the team got to: Finished, or the stop it is on. */
const whereOf = (team, stops) => (team.status === 'finished' ? t('Finished') : stops[team.stop]?.name ?? '')

function step ({ team, place }, stops) {
  const size = STEP[place] ?? STEP[3]
  const col = el('div', 'flex h-full w-[22cqw] min-w-0 flex-col items-center justify-end gap-[1cqh]')
  const token = flagToken(team.flag, 'border-base-content')
  Object.assign(token.style, { height: size.token, width: 'auto', aspectRatio: '1' })
  const block = el('div', 'flex w-full shrink-0 items-start justify-center rounded-t-box border border-b-0 border-panel-hairline bg-base-200 pt-[1cqh] font-bold')
  block.style.height = size.step
  block.style.fontSize = 'clamp(28px, 7cqh, 80px)'
  block.textContent = String(place)
  col.append(token, el('p', 'w-full truncate text-center text-xl font-semibold', teamName(team)))
  // The family as the second line where there is room (B63): only when the team typed a name.
  if (team.name) col.append(el('p', 'w-full truncate text-center text-base text-panel-hint', familyOf(team.flag)))
  col.append(el('p', 'w-full truncate text-center text-lg text-panel-hint', whereOf(team, stops)), silver(team, 'text-xl'), block)
  return col
}

export function renderPodium (state, { onContinue, stops = [] }) {
  const rows = ranked(state.teams || [])
  const root = el('div', 'flex h-full min-h-0 flex-col items-center justify-end gap-[3cqh] p-[4cqh]')
  root.dataset.podium = ''

  const steps = el('div', 'flex min-h-0 w-full flex-1 items-end justify-center gap-[1.5cqw]')
  const top = rows.slice(0, 3)
  for (const row of [top[1], top[0], top[2]].filter(Boolean)) steps.appendChild(step(row, stops))

  // Read down each column, like the standings under the map.
  const rest = el('ol', 'grid w-full max-w-6xl shrink-0 grid-flow-col grid-cols-3 gap-x-6 gap-y-1')
  rest.style.gridTemplateRows = `repeat(${Math.ceil((rows.length - 3) / 3)}, auto)`
  for (const { team, place } of rows.slice(3)) {
    const li = el('li', 'flex h-11 min-w-0 items-center gap-3 border-b border-panel-hairline text-lg')
    li.append(el('span', 'w-8 text-right font-semibold tabular-nums text-panel-hint', String(place)),
      flagToken(team.flag, 'h-8 w-8 border-base-content'),
      el('span', 'min-w-0 flex-1 truncate font-semibold', teamName(team)),
      el('span', 'shrink-0 truncate text-base text-panel-hint', whereOf(team, stops)),
      silver(team, ''))
    rest.appendChild(li)
  }

  const go = button(t('Continue the lesson'), 'btn-primary min-w-48 shrink-0', 'continue', () => onContinue())

  root.append(steps)
  if (rows.length > 3) root.append(rest)
  root.append(go)
  return root
}
