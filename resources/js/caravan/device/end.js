/**
 * The screens outside a round: finished (the team's place and seals, the podium by seals), the game gone
 * (the teacher closed it), and loading.
 */
import { t, tn } from '../../i18n.js'
import { places, rankOf, sealCount } from '../shared/format.js'
import { flagToken, roundIcon } from '../shared/icons.js'
import { teamLabel } from './join.js'
import { el, screen } from './ui.js'

/** Step heights by place, not by position: two teams sharing first both stand on the tall step. */
const STEP_HEIGHTS = { 1: 108, 2: 72, 3: 48 }

const sealsText = (team) => tn(':count seal|:count seals', sealCount(team))

function step (ctx, { team, place } = {}) {
  const col = el('div', 'flex w-28 flex-col items-center gap-2')
  if (!team) return col
  col.append(
    flagToken(ctx.cfg.flag_url, ctx.flags, team.flag, { size: 56, cls: team.flag === ctx.me?.flag ? 'ring-2 ring-primary' : '' }),
    el('span', 'w-full truncate text-center text-sm font-semibold', teamLabel(ctx, team)),
    el('span', 'text-sm tabular-nums text-base-content/80', sealsText(team)),
  )
  const block = el('div', 'flex w-full items-start justify-center rounded-t-box bg-base-300 pt-2 font-history text-3xl font-semibold')
  block.style.height = `${STEP_HEIGHTS[place] ?? STEP_HEIGHTS[3]}px`
  block.textContent = String(place)
  col.appendChild(block)
  return col
}

function podium (ctx) {
  const ranked = places(ctx.state?.teams)
  const steps = el('div', 'flex items-end justify-center gap-2')
  steps.dataset.podium = ''
  steps.append(step(ctx, ranked[1]), step(ctx, ranked[0]), step(ctx, ranked[2]))
  const rest = el('ol', 'flex w-full max-w-md flex-col gap-1')
  ranked.slice(3).forEach(({ team: tm, place }) => {
    const li = el('li', 'flex items-center gap-3 rounded-box bg-base-200 px-3 py-1 text-left')
    li.append(el('span', 'w-6 text-right font-semibold tabular-nums', place), flagToken(ctx.cfg.flag_url, ctx.flags, tm.flag, { size: 32 }), el('span', 'flex-1 truncate', teamLabel(ctx, tm)), el('span', 'tabular-nums', sealsText(tm)))
    rest.appendChild(li)
  })
  const box = el('div', 'flex w-full flex-col items-center gap-4')
  box.append(steps, rest)
  return box
}

export const finished = {
  key: (ctx) => JSON.stringify([ctx.me?.flag, (ctx.state?.teams ?? []).map(tm => [tm.flag, tm.name ?? null, tm.seals])]),
  render (ctx) {
    const teams = ctx.state?.teams ?? []
    const team = teams.find(tm => tm.flag === ctx.me?.flag)
    const big = el('div', 'flex items-baseline gap-2')
    big.dataset.seals = String(sealCount(team))
    big.append(el('span', 'font-history text-5xl font-semibold tabular-nums', sealsText(team)))
    return screen('finished', 'mx-auto w-full max-w-3xl items-center text-center',
      roundIcon('trophy', { size: 72, cls: 'bg-primary text-primary-content' }),
      el('h1', 'font-history text-4xl font-semibold', t('The game is over')),
      big,
      el('p', 'text-lg', t('Place :rank of :count', { rank: rankOf(teams, ctx.me?.flag) ?? '?', count: teams.length })),
      podium(ctx),
    )
  },
}

export const gone = {
  key: () => 'gone',
  render: () => screen('gone', 'items-center justify-center text-center', el('p', 'text-xl', t('This game has ended. Look at the class screen.'))),
}

export const loading = {
  key: () => 'loading',
  render: () => screen('loading', 'items-center justify-center', el('span', 'loading loading-spinner loading-lg text-primary')),
}
