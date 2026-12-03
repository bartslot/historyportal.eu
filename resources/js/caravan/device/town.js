/**
 * A city: the town square (its picture, the city's name, round hotspots to the Market, Stable, Inn (Tana
 * only), Orders (not in Almaliq) and Gate; they pulse once on a team's first visit; the city's news as a
 * card under the picture, the orders the team holds as chips), the inn, and the gate ("The road to :city",
 * pace and rations as segmented toggles with their cost spelled out, and the big Leave button, greyed with
 * the reason, with what leaving costs: hearts, an order, the khan's tax; leaving short of provisions asks
 * first, fix round 4 D42).
 */
import { t, tn } from '../../i18n.js'
import { KIND_LABELS, MAX_HEALTH, leaveBlocker, leaveHealthCost, legNeed, stopAt } from '../shared/format.js'
import { roundIcon } from '../shared/icons.js'
import { newsText } from '../shared/news.js'
import { backBar, button, el, picture, pulse, screen } from './ui.js'
import { baseKey } from './route.js'
import { bagMeter } from './market.js'
import { legPanel } from './leg.js'
import { lostOnLeaveLines, orderChips } from './orders.js'

const HOTSPOTS = [
  { id: 'market', label: 'Market' },
  { id: 'stable', label: 'Stable' },
  { id: 'inn', label: 'Inn', only: 'tana' },
  { id: 'orders', label: 'Orders', not: 'almaliq' },
  { id: 'gate', label: 'Gate' },
]

/** This city's news, the team's own (`team.news`), or null when it has none here. */
const newsHere = (team) => (team.news && Number(team.news.city) === Number(team.stop) ? team.news : null)

/** The news card under the square's picture: round icon, the title, one line of effect. */
function newsCard (ctx) {
  const news = newsHere(ctx.team)
  const words = news && newsText(news, ctx.board)
  if (!words) return null
  const card = el('div', 'flex items-center gap-3 rounded-box border border-base-300 bg-base-200 p-3')
  card.dataset.news = news.id
  const text = el('div', 'flex min-w-0 flex-col')
  text.append(el('span', 'text-lg font-semibold', words.title), el('span', 'text-sm text-base-content/80', words.effect))
  card.append(roundIcon('news', { cls: 'bg-primary text-primary-content' }), text)
  return card
}

/** The khan's tax at this gate: 1 silver per good carried, as far as the silver goes. */
function taxLine (team) {
  if (newsHere(team)?.id !== 'tax') return null
  const count = Math.min(Number(team.load) || 0, Number(team.silver) || 0)
  return count > 0 ? el('p', 'text-base text-base-content/80', t('The khan\'s tax collectors take :count silver when you leave.', { count })) : null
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
  key: baseKey,
  render (ctx) {
    const stop = stopAt(ctx.board, ctx.team.stop)
    // 4:3 on a phone: room for the hotspots in two or three rows under the city's name.
    const pic = picture(`${ctx.cfg.image_url}/tana-square.webp`, { land: stop?.land, cls: 'aspect-[4/3] max-h-[62vh] md:aspect-[16/9]' })
    pic.appendChild(el('h1', 'absolute left-3 top-3 rounded-box bg-base-100 px-4 py-1 font-history text-4xl font-semibold', stop?.name ?? ''))
    const spots = el('div', 'absolute inset-x-0 bottom-3 flex flex-wrap justify-center gap-2 px-3 md:gap-3')
    const list = HOTSPOTS.filter(h => (!h.only || h.only === stop?.id) && h.not !== stop?.id).map(h => hotspot(ctx, h))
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
    const chips = orderChips(ctx)
    if (chips) info.appendChild(chips)
    const hint = el('p', 'text-sm text-base-content/70', t('Buy goods at the market and animals at the stable, then leave through the gate.'))
    return screen('square', 'mx-auto w-full max-w-6xl', pic, newsCard(ctx), info, hint)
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

/** jsdom (vitest) has no showModal: the open attribute stands in. */
const openDialog = (d) => (d.showModal ? d.showModal() : d.setAttribute('open', ''))
const closeDialog = (d) => (d.close ? d.close() : d.removeAttribute('open'))

/** The leg needs more provisions than the team carries (an animal that cannot go is the server's refusal). */
const shortOfFood = (team) => {
  const need = legNeed(team)
  return !!need && need.need !== null && need.short
}

/**
 * Leaving short of provisions (fix round 4, D42: most catches came from leaving short with only a red line as
 * warning): "Buy provisions" goes to the market, "Leave anyway" leaves; Escape or a tap beside it stays.
 */
function shortDialog (ctx, leave) {
  const dialog = el('dialog', 'modal modal-bottom sm:modal-middle')
  dialog.dataset.dialog = 'leave-short'
  const box = el('div', 'modal-box flex flex-col gap-4 shadow-none')
  const actions = el('div', 'flex flex-wrap gap-2')
  actions.append(
    button(t('Buy provisions'), { cls: 'btn-neutral flex-1', iconName: 'market', data: { action: 'buy-provisions' }, onClick: () => { closeDialog(dialog); ctx.go('market') } }),
    button(t('Leave anyway'), { cls: 'btn-primary flex-1', iconName: 'travel', data: { action: 'leave-anyway' }, onClick: () => { closeDialog(dialog); ctx.act('leave', {}, leave) } }),
  )
  box.append(el('p', 'text-lg font-semibold', t('Not enough provisions for this road. Leave anyway?')), actions)
  const backdrop = el('form', 'modal-backdrop')
  backdrop.method = 'dialog'
  backdrop.appendChild(el('button', '', t('Close')))
  dialog.append(box, backdrop)
  return dialog
}

export const gate = {
  key: baseKey,
  render (ctx) {
    const team = ctx.team
    const blocked = leaveBlocker(team, ctx.state?.phase)
    const hearts = leaveHealthCost(team)
    const dials = el('div', 'grid gap-4 sm:grid-cols-2')
    dials.append(dial(ctx, 'pace'), dial(ctx, 'rations'))
    let confirm = null
    const leave = button(t('Leave the city'), {
      cls: 'btn-primary w-full text-lg',
      iconName: 'travel',
      disabled: !!blocked,
      data: { action: 'leave' },
      onClick: (b) => (confirm ? openDialog(confirm) : ctx.act('leave', {}, b)),
    })
    confirm = shortOfFood(team) ? shortDialog(ctx, leave) : null
    const foot = el('div', 'flex flex-col gap-2')
    foot.appendChild(leave)
    if (confirm) foot.appendChild(confirm)
    if (blocked) foot.appendChild(el('p', 'text-base text-base-content/80', t(blocked)))
    else if (hearts > 0) foot.appendChild(el('p', 'text-base text-base-content/80', tn('Leaving like this costs :count heart.|Leaving like this costs :count hearts.', hearts)))
    foot.append(...[...lostOnLeaveLines(ctx), taxLine(team)].filter(Boolean))
    return screen('gate', 'mx-auto w-full max-w-4xl', backBar(ctx, t('Gate')), legPanel(ctx, team), dials, foot)
  },
}

