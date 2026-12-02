/**
 * On the road: where you are, the next stop and what it costs your animals, one big Travel on button
 * (greyed with "Wait for the next turn" once you moved this turn), a village's small stall, and a mini
 * route strip with every team's token. The strip redraws on its own when other teams move, so a tap on
 * Travel on is never lost to a rebuild.
 */
import { t, tn } from '../../i18n.js'
import { LAND_COLOURS, LAND_LABELS, namedAfterLand, stopAt, stopCost, teamsByStop, travelBlocker } from '../shared/format.js'
import { flagToken } from '../shared/icons.js'
import { button, el, landChip, screen } from './ui.js'
import { baseKey } from './route.js'
import { villageStall } from './market.js'

const stopName = (stop) => stop?.name ?? stop?.id ?? ''

/** The stop's land chip, or null when the stop is simply called after its land ("Steppe" in the steppe). */
const chipFor = (stop) => (stop && !namedAfterLand(stop, t(LAND_LABELS[stop.land] ?? '')) ? landChip(stop.land) : null)

function costLine (ctx, team, index) {
  const stop = stopAt(ctx.board, index)
  if (!team.transport || team.transport === 'none') return t('Buy animals at the stable first.')
  const cost = stopCost(ctx.board, team, index)
  if (cost === null) return team.transport === 'oxcart' && stop?.land === 'mountains' ? t('An ox-cart cannot climb into the mountains.') : t('Your animals cannot go there.')
  return tn('Your animals eat :count provision there.|Your animals eat :count provisions there.', cost)
}

/** The next stop: its name and land, what your animals eat there, and anything waiting on it. */
export function nextStop (ctx, team) {
  const index = Number(team.stop) + 1
  const stop = stopAt(ctx.board, index)
  if (!stop) return null
  const box = el('div', 'flex flex-col gap-2 rounded-box border border-base-300 bg-base-200 p-4')
  const head = el('div', 'flex flex-wrap items-center gap-3')
  head.append(el('span', 'text-lg font-semibold', t('Next stop: :name', { name: stopName(stop) })), chipFor(stop) ?? '')
  box.append(head, el('p', 'text-base', costLine(ctx, team, index)))
  const cost = stopCost(ctx.board, team, index)
  if (cost !== null && cost > Number(team.provisions)) {
    box.appendChild(el('p', 'text-base text-warning', t('Not enough provisions for that stop. A caravan that cannot feed its animals is caught.')))
  }
  if (Number.isFinite(stop.toll)) box.appendChild(el('p', 'text-sm text-base-content/80', t('Toll on the bridge: :price silver.', { price: stop.toll })))
  if (stop.card) box.appendChild(el('p', 'text-sm text-base-content/80', t('Something will happen on the way there.')))
  if (stop.shelter && stop.kind !== 'city') box.appendChild(el('p', 'text-sm text-base-content/80', t('A shelter from raiders.')))
  return box
}

function tokens (ctx, flags) {
  const col = el('div', 'flex h-16 flex-col items-center justify-end')
  const mine = ctx.me?.flag
  const ordered = [...flags].sort((a, b) => (b === mine) - (a === mine))
  if (ordered.length > 2) col.appendChild(el('span', 'mb-0.5 text-xs font-semibold leading-none', `+${ordered.length - 2}`))
  ordered.slice(0, 2).reverse().forEach((flag, i) => {
    col.appendChild(flagToken(ctx.cfg.flag_url, ctx.flags, flag, { size: 22, cls: `${i ? '-mt-1.5' : ''} ${flag === mine ? 'ring-2 ring-primary' : 'ring-1 ring-base-100'}` }))
  })
  return col
}

/**
 * A stop's name under the strip. Wide: every city, on two alternating lines. Narrow (a phone): only the
 * first and last city and your own stop (on the second line), so the names never run into each other.
 */
function stopLabel (stop, i, count, here, cityNo) {
  const base = 'h-8 whitespace-nowrap text-center text-xs'
  const wideLine = cityNo % 2 ? 'md:pt-4' : ''
  const end = i === 0 ? 'self-start' : i === count - 1 ? 'self-end' : ''
  if (end) return el('span', `${base} ${end} ${wideLine} text-base-content/70`, stopName(stop))
  const city = stop.kind === 'city'
  if (i === here) {
    const lean = i < count / 4 ? 'self-start md:self-center' : i >= (count * 3) / 4 ? 'self-end md:self-center' : ''
    const wide = city ? (cityNo % 2 ? '' : 'md:pt-0') : 'md:invisible'
    return el('span', `${base} ${lean} pt-4 ${wide} font-semibold text-base-content`, stopName(stop))
  }
  return el('span', `${base} invisible md:visible ${wideLine} text-base-content/70`, city ? stopName(stop) : '')
}

/** Every stop as a dot in its land's colour (cities larger, named), every team's token above its stop. */
export function routeStrip (ctx) {
  const stops = ctx.board?.stops ?? []
  const here = ctx.team?.stop
  const by = teamsByStop(ctx.state?.teams, stops.length)
  const grid = el('div', 'grid items-end')
  grid.style.gridTemplateColumns = `repeat(${Math.max(1, stops.length)}, minmax(0, 1fr))`
  stops.forEach((stop, i) => {
    const col = el('div', 'flex min-w-0 flex-col items-center gap-1')
    const city = stop.kind === 'city'
    const dotRow = el('div', 'relative flex h-5 w-full items-center justify-center before:absolute before:inset-x-0 before:top-1/2 before:h-0.5 before:-translate-y-1/2 before:bg-base-300')
    const dot = el('span', `relative rounded-full ${i === here ? 'ring-2 ring-primary ring-offset-2 ring-offset-base-200' : ''}`)
    const size = city ? 18 : 10
    dot.style.width = `${size}px`
    dot.style.height = `${size}px`
    dot.style.background = LAND_COLOURS[stop.land] ?? '#94a3b8'
    dot.title = stopName(stop)
    dotRow.appendChild(dot)
    // City names alternate between two lines so neighbours (Astrakhan, Saray, Saraichuk) never overlap.
    const cityNo = stops.slice(0, i).filter(x => x.kind === 'city').length
    col.append(tokens(ctx, by[i]), dotRow, stopLabel(stop, i, stops.length, here, cityNo))
    grid.appendChild(col)
  })
  return grid
}

export const road = {
  key: baseKey,
  liveKey: (ctx) => JSON.stringify((ctx.state?.teams ?? []).map(tm => [tm.flag, tm.stop])),
  live (ctx, host) {
    host.querySelector('[data-route-strip]')?.replaceChildren(routeStrip(ctx))
  },
  render (ctx) {
    const team = ctx.team
    const stop = stopAt(ctx.board, team.stop)
    const where = el('div', 'flex flex-wrap items-center gap-3')
    where.append(el('h1', 'font-history text-3xl font-semibold', t('You are at :name', { name: stopName(stop) })), chipFor(stop) ?? '')
    const blocked = travelBlocker(team, ctx.state)
    const go = el('div', 'flex flex-col gap-2')
    // One move per turn: the tap names the turn it saw (the server refuses a stale one), and the button is
    // off until the state shows the move, so a double tap cannot become two stops.
    const travel = (b) => { b.disabled = true; ctx.act('travel', { turn: ctx.state?.turn }, b) }
    go.appendChild(button(t('Travel on'), { cls: 'btn-primary w-full text-lg', iconName: 'travel', disabled: !!blocked, data: { action: 'travel' }, onClick: travel }))
    if (blocked) go.appendChild(el('p', 'text-base text-base-content/80', t(blocked)))
    const strip = el('div', 'flex flex-col gap-2 rounded-box border border-base-300 bg-base-200 p-3')
    strip.appendChild(el('h2', 'text-sm font-semibold uppercase tracking-widest text-base-content/70', t('The road to Almaliq')))
    const host = el('div', '')
    host.dataset.routeStrip = ''
    strip.appendChild(host)
    return screen('road', 'mx-auto w-full max-w-5xl', where, nextStop(ctx, team), go, stop?.kind === 'village' ? villageStall(ctx) : null, strip)
  },
}
