/**
 * A city: the town square (its picture, the city's name, round hotspots to the Market, Stable, Inn (Tana
 * only) and Gate; they pulse once on a team's first visit), the inn, and the gate (pace and rations as
 * segmented toggles with their cost spelled out, and the big Leave button, greyed with the reason).
 */
import { t, tn } from '../../i18n.js'
import { KIND_LABELS, MAX_HEALTH, leaveBlocker, leaveHealthCost, othersWaiting, stopAt } from '../shared/format.js'
import { roundIcon } from '../shared/icons.js'
import { backBar, button, el, picture, pulse, screen } from './ui.js'
import { baseKey } from './route.js'
import { nextStop } from './road.js'
import { bagMeter } from './market.js'

const HOTSPOTS = [
  { id: 'market', label: 'Market' },
  { id: 'stable', label: 'Stable' },
  { id: 'inn', label: 'Inn', only: 'tana' },
  { id: 'gate', label: 'Gate' },
]

/** The square and the gate also redraw when the rest of the class is done and waits for this team. */
const townKey = (ctx) => `${baseKey(ctx)}|${othersWaiting(ctx.team, ctx.state)}`

/** "The others are waiting for you", or null. */
function waitingLine (ctx) {
  return othersWaiting(ctx.team, ctx.state)
    ? el('p', 'rounded-box border border-primary bg-base-200 p-3 text-base font-semibold', t('The other teams are waiting for you. Leave when you are ready.'))
    : null
}

function hotspot (ctx, h) {
  const b = el('button', 'btn h-11 min-h-11 gap-2 rounded-full border-base-300 bg-base-100 pl-1 pr-5 text-base shadow-none')
  b.type = 'button'
  b.style.height = '44px'
  b.dataset.hotspot = h.id
  b.append(roundIcon(h.id, { size: 36, cls: 'bg-primary text-primary-content' }), el('span', '', t(h.label)))
  b.addEventListener('click', () => ctx.go(h.id))
  return b
}

export const square = {
  key: townKey,
  render (ctx) {
    const stop = stopAt(ctx.board, ctx.team.stop)
    const pic = picture(`${ctx.cfg.image_url}/tana-square.webp`, { land: stop?.land, cls: 'aspect-[16/9] max-h-[62vh]' })
    pic.appendChild(el('h1', 'absolute left-3 top-3 rounded-box bg-base-100 px-4 py-1 font-history text-4xl font-semibold', stop?.name ?? ''))
    const spots = el('div', 'absolute inset-x-0 bottom-3 flex flex-wrap justify-center gap-3 px-3')
    const list = HOTSPOTS.filter(h => !h.only || h.only === stop?.id).map(h => hotspot(ctx, h))
    spots.append(...list)
    pic.appendChild(spots)
    if (stop && !ctx.visited.has(stop.id)) {
      ctx.visited.add(stop.id)
      setTimeout(() => list.forEach((b, i) => setTimeout(() => pulse(b), i * 120)), 0)
    }
    const team = ctx.team
    const animals = team.transport && team.transport !== 'none' ? t(KIND_LABELS[team.transport]) : t('none yet')
    const info = el('div', 'flex flex-col gap-2 rounded-box border border-base-300 bg-base-200 p-3')
    info.append(el('p', 'text-base', t('Your animals: :animals', { animals })), bagMeter(team))
    const hint = el('p', 'text-sm text-base-content/70', t('Buy goods at the market and animals at the stable, then leave through the gate.'))
    return screen('square', 'mx-auto w-full max-w-6xl', pic, waitingLine(ctx), info, hint)
  },
}

function innCard (ctx, item, title, text, price, owned) {
  const card = el('div', 'flex flex-col gap-3 rounded-box border border-base-300 bg-base-200 p-4')
  const head = el('div', 'flex items-center gap-3')
  head.append(roundIcon(item), el('span', 'text-lg font-semibold', title))
  card.append(head, el('p', 'text-base text-base-content/80', text))
  card.appendChild(button(owned ? t(item === 'interpreter' ? 'Hired' : 'Packed') : t('Buy for :price silver', { price }), {
    cls: `mt-auto w-full ${owned ? 'btn-neutral' : 'btn-primary'}`,
    iconName: owned ? 'check' : null,
    disabled: owned,
    data: { hire: item },
    onClick: (b) => ctx.act('hire', { item }, b),
  }))
  return card
}

export const inn = {
  key: baseKey,
  render (ctx) {
    const prices = ctx.board?.inn ?? {}
    const cards = el('div', 'grid gap-3 sm:grid-cols-2')
    cards.append(
      innCard(ctx, 'interpreter', t('Interpreter'), t('Talks for you with riders and toll keepers. Some cards cost less.'), prices.interpreter, !!ctx.team.interpreter),
      innCard(ctx, 'spare_axle', t('Spare axle'), t('Fixes a broken axle once, for free.'), prices.spare_axle, !!ctx.team.spare_axle),
    )
    // A caught caravan is let go here with few hearts: they only fill up again in the next city it reaches.
    const health = Number(ctx.team.health) || 0
    const rest = health >= MAX_HEALTH
      ? t('Your caravan rests in every city: your hearts are full again.')
      : tn('Your caravan was caught: it has :count heart. Arrive in the next city to rest.|Your caravan was caught: it has :count hearts. Arrive in the next city to rest.', health)
    return screen('inn', 'mx-auto w-full max-w-4xl', backBar(ctx, t('Inn')), cards, el('p', 'text-sm text-base-content/70', rest))
  },
}

const DIALS = {
  pace: { label: 'Pace', options: [['normal', 'Normal'], ['fast', 'Fast']], costs: { normal: 'The usual provisions per stop.', fast: '1 provision less per stop. You lose 1 heart when you leave.' } },
  rations: { label: 'Rations', options: [['full', 'Full'], ['half', 'Half']], costs: { full: 'Your animals eat their fill.', half: 'Half the provisions per stop. You lose 1 heart when you leave.' } },
}

function dial (ctx, name) {
  const d = DIALS[name]
  const team = ctx.team
  const current = team[name] ?? d.options[0][0]
  const box = el('div', 'flex flex-col gap-2')
  box.appendChild(el('span', 'text-sm font-semibold uppercase tracking-widest text-base-content/70', t(d.label)))
  const group = el('div', 'join w-full')
  for (const [value, label] of d.options) {
    const on = value === current
    group.appendChild(button(t(label), {
      cls: `join-item flex-1 ${on ? 'btn-primary' : 'btn-neutral'}`,
      iconName: on ? 'check' : null,
      data: { dial: name, value },
      onClick: (b) => { if (!on) ctx.act('set_dials', { pace: team.pace ?? 'normal', rations: team.rations ?? 'full', [name]: value }, b) },
    }))
  }
  box.append(group, el('p', 'text-sm text-base-content/80', t(d.costs[current])))
  return box
}

export const gate = {
  key: townKey,
  render (ctx) {
    const team = ctx.team
    const blocked = leaveBlocker(team, ctx.state?.phase)
    const hearts = leaveHealthCost(team)
    const dials = el('div', 'grid gap-4 sm:grid-cols-2')
    dials.append(dial(ctx, 'pace'), dial(ctx, 'rations'))
    const leave = button(t('Leave the city'), { cls: 'btn-primary w-full text-lg', iconName: 'travel', disabled: !!blocked, data: { action: 'leave' }, onClick: (b) => ctx.act('leave', {}, b) })
    const foot = el('div', 'flex flex-col gap-2')
    foot.appendChild(leave)
    if (blocked) foot.appendChild(el('p', 'text-base text-base-content/80', t(blocked)))
    else if (hearts > 0) foot.appendChild(el('p', 'text-base text-base-content/80', tn('Leaving like this costs :count heart.|Leaving like this costs :count hearts.', hearts)))
    return screen('gate', 'mx-auto w-full max-w-4xl', backBar(ctx, t('Gate')), waitingLine(ctx), nextStop(ctx, team), dials, foot)
  },
}

