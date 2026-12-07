/**
 * The end of the game: the top three on steps (second, first, third), everyone else in a list
 * below, and Continue lesson. Places come from ranked() (shared places(): by seals, then who reached
 * them first, S8 and F5); equal places stand on equal steps. Each count says "seals" (F5). When teams on the
 * steps have the same seals on different places, one line under them says why (G5). The steps take the height the list and the button leave (fix round
 * 1: at 1280x720 with fifteen teams the list covered them), capped at the sizes they have on an
 * empty screen.
 */
import { tn, t } from '../../i18n.js'
import { sealCount } from '../shared/format.js'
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

function seals (team, cls) {
  const s = el('span', `inline-flex items-center gap-1 font-semibold tabular-nums ${cls}`)
  s.append(heroIcon('seal', 'h-[1em] w-[1em]'), document.createTextNode(tn(':count seal|:count seals', sealCount(team))))
  return s
}

function step ({ team, place }) {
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
  col.append(seals(team, 'text-xl'), block)
  return col
}

/** Two teams on the steps with the same seals but not the same place: the time broke the tie. */
const timeBroken = (top) => top.some((a, i) => top.slice(i + 1).some(b => sealCount(a.team) === sealCount(b.team) && a.place !== b.place))

export function renderPodium (state, { onContinue }) {
  const rows = ranked(state.teams || [])
  const root = el('div', 'flex h-full min-h-0 flex-col items-center justify-end gap-[3cqh] p-[4cqh]')
  root.dataset.podium = ''

  const steps = el('div', 'flex min-h-0 w-full flex-1 items-end justify-center gap-[1.5cqw]')
  const top = rows.slice(0, 3)
  for (const row of [top[1], top[0], top[2]].filter(Boolean)) steps.appendChild(step(row))

  // Read down each column, like the standings under the map.
  const rest = el('ol', 'grid w-full max-w-6xl shrink-0 grid-flow-col grid-cols-3 gap-x-6 gap-y-1')
  rest.style.gridTemplateRows = `repeat(${Math.ceil((rows.length - 3) / 3)}, auto)`
  for (const { team, place } of rows.slice(3)) {
    const li = el('li', 'flex h-11 min-w-0 items-center gap-3 border-b border-panel-hairline text-lg')
    li.append(el('span', 'w-8 text-right font-semibold tabular-nums text-panel-hint', String(place)),
      flagToken(team.flag, 'h-8 w-8 border-base-content'),
      el('span', 'min-w-0 flex-1 truncate font-semibold', teamName(team)),
      seals(team, ''))
    rest.appendChild(li)
  }

  const go = button(t('Continue the lesson'), 'btn-primary min-w-48 shrink-0', 'continue', () => onContinue())

  root.append(steps)
  if (timeBroken(top)) {
    const why = el('p', 'shrink-0 text-lg text-panel-hint', t('Same seals: the team that got there first is ahead.'))
    why.dataset.tieBreak = ''
    root.append(why)
  }
  if (rows.length > 3) root.append(rest)
  root.append(go)
  return root
}
