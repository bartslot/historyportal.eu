/**
 * The top bar over the lay and travel screens (v2): the team's flag and name, the seconds left (ticking
 * locally, caravan-device.js updates `[data-seconds]`), "Round 2 of 3", the phase, and the hand as three
 * counters (camel 2, horse 1, donkey 2). Hooks: `[data-phase]` on the bar, `[data-seconds]` and
 * `[data-hand="{animal}"]` hold only their number. Two rows, so it fits a 390 px phone.
 */
import { t } from '../../i18n.js'
import { ANIMALS, ANIMAL_LABELS, PHASE_LABELS, flagInfo } from '../shared/format.js'
import { animalBadge, flagToken } from '../shared/icons.js'
import { el } from './ui.js'

function counter (ctx, animal, count) {
  const item = el('span', 'flex items-center gap-1')
  item.title = t(ANIMAL_LABELS[animal])
  const num = el('span', 'text-lg font-semibold tabular-nums', String(count))
  num.dataset.hand = animal
  item.append(animalBadge(ctx.cfg.image_url, animal, { size: 32, label: t(ANIMAL_LABELS[animal]) }), num)
  return item
}

/** What the bar shows, so it is rebuilt only when that changes (not every second). */
export const hudKey = (ctx, team) => JSON.stringify([team.flag, team.name ?? null, team.hand, ctx.state?.phase, ctx.state?.round])

export function hud (ctx, team) {
  const { phase, round } = ctx.state
  const bar = el('header', 'flex flex-col gap-1 border-b border-base-300 bg-base-200 px-3 py-2 md:px-4')
  bar.dataset.phase = phase

  const top = el('div', 'flex items-center gap-3')
  const label = el('span', 'min-w-0 flex-1 truncate font-history text-xl font-semibold', team.name || flagInfo(ctx.flags, team.flag).family)
  const seconds = el('span', 'font-history text-3xl font-semibold tabular-nums')
  seconds.dataset.seconds = ''
  seconds.setAttribute('aria-label', t('Seconds left'))
  top.append(flagToken(ctx.cfg.flag_url, ctx.flags, team.flag, { size: 32 }), label, seconds)

  const bottom = el('div', 'flex items-center gap-3')
  const where = el('div', 'flex min-w-0 flex-1 flex-col text-sm leading-tight')
  where.append(
    el('span', 'truncate text-base-content/80', t('Round :n of :m', { n: round, m: ctx.board?.rounds ?? 3 })),
    el('span', 'truncate font-semibold', t(PHASE_LABELS[phase] ?? '')),
  )
  const hand = el('div', 'flex shrink-0 items-center gap-2')
  hand.setAttribute('aria-label', t('Your cards'))
  hand.append(...ANIMALS.map(a => counter(ctx, a, Number(team.hand?.[a]) || 0)))
  bottom.append(where, hand)

  bar.append(top, bottom)
  return bar
}
