/**
 * The screens with nothing to trade: caught (sent back to the last city), finished (score and place, the
 * podium once every team is in), the game gone (the teacher closed it), and loading.
 */
import { t } from '../../i18n.js'
import { flagInfo, places, rankOf, stopAt } from '../shared/format.js'
import { flagToken, roundIcon } from '../shared/icons.js'
import { button, el, screen } from './ui.js'
import { baseKey } from './route.js'

export const caught = {
  key: baseKey,
  render (ctx) {
    const city = stopAt(ctx.board, ctx.team.last_city ?? ctx.team.stop)
    return screen('caught', 'mx-auto w-full max-w-xl items-center justify-center text-center',
      roundIcon('caught', { size: 96, cls: 'bg-warning text-warning-content' }),
      el('h1', 'font-history text-4xl font-semibold', t('Caught!')),
      el('p', 'text-lg', t('Your caravan was sent back to :city. You lost one good, and your animals need food again.', { city: city?.name ?? '' })),
      button(t('OK'), { cls: 'btn-primary w-full max-w-xs text-lg', data: { action: 'caught-ok' }, onClick: () => ctx.closeCaught() }),
    )
  },
}

/** Step heights by place, not by position: two teams sharing first both stand on the tall step. */
const STEP_HEIGHTS = { 1: 108, 2: 72, 3: 48 }

/** Where the team got to: the ranking counts the road first, so the class sees why 30 silver at Tana ranks low. */
const whereOf = (ctx, tm) => (tm.status === 'finished' ? t('Finished') : stopAt(ctx.board, tm.stop)?.name ?? '')

function step (ctx, { team, place } = {}) {
  const col = el('div', 'flex w-28 flex-col items-center gap-2')
  if (!team) return col
  const height = STEP_HEIGHTS[place] ?? STEP_HEIGHTS[3]
  col.append(
    flagToken(ctx.cfg.flag_url, ctx.flags, team.flag, { size: 56, cls: team.flag === ctx.me?.flag ? 'ring-2 ring-primary' : '' }),
    el('span', 'w-full truncate text-center text-sm font-semibold', flagInfo(ctx.flags, team.flag).family),
    el('span', 'w-full truncate text-center text-sm text-base-content/80', whereOf(ctx, team)),
    el('span', 'text-sm tabular-nums text-base-content/80', t(':count silver', { count: team.score ?? team.silver ?? 0 })),
  )
  const block = el('div', 'flex w-full items-start justify-center rounded-t-box bg-base-300 pt-2 font-history text-3xl font-semibold')
  block.style.height = `${height}px`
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
    li.append(el('span', 'w-6 text-right font-semibold tabular-nums', place), flagToken(ctx.cfg.flag_url, ctx.flags, tm.flag, { size: 32 }), el('span', 'flex-1 truncate', flagInfo(ctx.flags, tm.flag).family), el('span', 'shrink-0 truncate text-sm text-base-content/80', whereOf(ctx, tm)), el('span', 'tabular-nums', t(':count silver', { count: tm.score ?? tm.silver ?? 0 })))
    rest.appendChild(li)
  })
  const box = el('div', 'flex w-full flex-col items-center gap-4')
  box.append(steps, rest)
  return box
}

export const finished = {
  key: (ctx) => JSON.stringify([baseKey(ctx), (ctx.state?.teams ?? []).map(tm => [tm.flag, tm.status, tm.stop, tm.score, tm.silver, tm.health])]),
  render (ctx) {
    const teams = ctx.state?.teams ?? []
    const all = ctx.state?.phase === 'finished' || teams.every(tm => tm.status === 'finished')
    const arrived = ctx.team.status === 'finished'
    const score = ctx.team.score ?? ctx.team.silver ?? 0
    const big = el('div', 'flex items-baseline gap-2')
    big.append(el('span', 'font-history text-6xl font-semibold tabular-nums', score), el('span', 'text-xl text-base-content/80', t('silver')))
    return screen('finished', 'mx-auto w-full max-w-3xl items-center text-center',
      roundIcon('trophy', { size: 72, cls: 'bg-primary text-primary-content' }),
      el('h1', 'font-history text-4xl font-semibold', arrived ? t('You reached Almaliq') : t('The game is over')),
      big,
      el('p', 'text-lg', t('Place :rank of :count', { rank: rankOf(teams, ctx.team.flag) ?? '?', count: teams.length })),
      all ? podium(ctx) : el('p', 'text-base text-base-content/80', t('Waiting for the other caravans to arrive.')),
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
