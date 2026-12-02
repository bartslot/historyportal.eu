/**
 * The leg ahead, from the server's `team.leg` (never worked out here): at the gate "The road to :city"
 * (its stops as a strip of land badges with names, tolls and shelters, then what each kind of animal
 * would eat on it, the team's own highlighted), and the one line both the gate and the road show:
 * "You carry 4 provisions. With Horses this road needs 6.", in the error colour when short.
 */
import { t } from '../../i18n.js'
import { KINDS, KIND_LABELS, LAND_COLOURS, LAND_LABELS, legNeed, stopAt } from '../shared/format.js'
import { icon, provisionsIcon } from '../shared/icons.js'
import { el } from './ui.js'

/** What the team carries against what the leg needs, or null without animals or a leg. */
export function legLine (team) {
  const need = legNeed(team)
  if (!need) return null
  const text = need.need === null
    ? (need.kind === 'oxcart' ? t('An ox-cart cannot climb into the mountains.') : t('Your animals cannot go there.'))
    : t('You carry :have provisions. With :animals this road needs :need.', { have: need.have, animals: t(KIND_LABELS[need.kind]), need: need.need })
  const p = el('p', `text-base ${need.short ? 'font-semibold text-error' : ''}`, text)
  p.dataset.legShort = String(need.short)
  return p
}

function stopCell (stop, isEnd) {
  const cell = el('li', 'flex w-20 shrink-0 flex-col items-center gap-1 text-center')
  const badge = el('span', 'inline-flex size-8 items-center justify-center rounded-full text-primary-content')
  badge.style.background = LAND_COLOURS[stop.land] ?? '#94a3b8'
  badge.title = t(LAND_LABELS[stop.land] ?? stop.land ?? '')
  const shelter = stop.shelter && stop.kind !== 'city'
  if (shelter) badge.appendChild(icon('shelter', 18))
  cell.append(badge, el('span', `w-full text-xs leading-tight ${isEnd ? 'font-semibold' : 'text-base-content/80'}`, stop.name ?? ''))
  if (shelter) cell.appendChild(el('span', 'text-xs text-base-content/70', t('Shelter')))
  if (Number.isFinite(stop.toll)) cell.appendChild(el('span', 'text-xs text-base-content/70', t('Toll :count', { count: stop.toll })))
  return cell
}

function needCell (team, leg, kind) {
  const n = leg.need?.[kind]
  const own = team.transport === kind
  const cell = el('div', `flex flex-col gap-1 rounded-box border p-2 ${own ? 'border-primary bg-base-300' : 'border-base-300 bg-base-100'}`)
  cell.dataset.legNeed = kind
  const value = el('span', 'flex items-center gap-1 text-base font-semibold tabular-nums')
  if (Number.isFinite(n)) value.append(provisionsIcon(18), el('span', '', n))
  else value.textContent = t('Cannot go')
  const name = el('span', 'flex items-center gap-1 text-sm', t(KIND_LABELS[kind]))
  // Your own animals: the primary border, and a tick for those who do not see colour.
  if (own) name.prepend(icon('check', 16))
  cell.append(name, value)
  return cell
}

/** "The road to :city": the leg's stops, toll and shelters, and each animal's provisions for it. */
export function legPanel (ctx, team) {
  const leg = team.leg
  if (!leg) return null
  const box = el('div', 'flex flex-col gap-3 rounded-box border border-base-300 bg-base-200 p-4')
  box.dataset.leg = String(leg.to)
  box.appendChild(el('h2', 'text-lg font-semibold', t('The road to :city', { city: stopAt(ctx.board, leg.to)?.name ?? '' })))
  const strip = el('ol', 'flex gap-1 overflow-x-auto pb-1')
  for (const index of leg.stops ?? []) {
    const stop = stopAt(ctx.board, index)
    if (stop) strip.appendChild(stopCell(stop, index === leg.to))
  }
  box.appendChild(strip)
  if (Number(leg.toll) > 0) box.appendChild(el('p', 'text-sm text-base-content/80', t('Toll on this road: :count silver.', { count: leg.toll })))
  box.appendChild(el('span', 'text-sm font-semibold uppercase tracking-widest text-base-content/70', t('Provisions for this road')))
  const needs = el('div', 'grid grid-cols-2 gap-2 sm:grid-cols-4')
  for (const kind of KINDS) needs.appendChild(needCell(team, leg, kind))
  box.appendChild(needs)
  const line = legLine(team)
  if (line) box.appendChild(line)
  return box
}
