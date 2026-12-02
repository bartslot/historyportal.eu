/**
 * Orders to deliver: the screen behind the square's Orders hotspot (this city's two offers to take, the
 * team's own orders to deliver here or drop), the small chips the square and the road show for held
 * orders ("3 linen to Urgench"), and the lines the gate and the toasts use. The rules are the server's.
 */
import { t } from '../../i18n.js'
import { ITEM_WORDS, MAX_ORDERS, ORDER_DEPOSIT, cityOffers, cityIndex, heldOrders, orderById, stopAt } from '../shared/format.js'
import { icon, roundIcon } from '../shared/icons.js'
import { backBar, button, el, screen } from './ui.js'
import { baseKey } from './route.js'

const word = (item) => t(ITEM_WORDS[item] ?? item ?? '')

/** "3 linen to Urgench". */
export function orderText (board, order) {
  return t(':count :item to :city', { count: order.qty, item: word(order.item), city: stopAt(board, cityIndex(board, order.to))?.name ?? '' })
}

/** "Your order for 3 linen is lost." for an order id (or object) the server lost on leaving. */
export function lostText (board, ref) {
  const order = orderById(board, ref)
  return order ? t('Your order for :count :item is lost.', { count: order.qty, item: word(order.item) }) : null
}

/** The held orders as small chips, or null when the team holds none. */
export function orderChips (ctx) {
  const held = heldOrders(ctx.team, ctx.board)
  if (!held.length) return null
  const row = el('div', 'flex flex-wrap gap-2')
  for (const o of held) {
    const chip = el('span', `inline-flex h-8 items-center gap-2 rounded-full px-3 text-sm font-semibold ${o.here ? 'bg-primary text-primary-content' : 'bg-base-300'}`)
    chip.dataset.orderChip = o.id
    chip.append(icon('orders', 16), el('span', '', orderText(ctx.board, o)))
    row.appendChild(chip)
  }
  return row
}

/** The gate's warning for every held order this city is the destination of. */
export function lostOnLeaveLines (ctx) {
  return heldOrders(ctx.team, ctx.board).filter(o => o.here).map(o => {
    const p = el('p', 'text-base font-semibold text-error', t('Leaving now loses your order for :count :item.', { count: o.qty, item: word(o.item) }))
    p.dataset.orderWarn = o.id
    return p
  })
}

function money (label, count) {
  return el('span', 'text-sm text-base-content/80 tabular-nums', t(label, { count }))
}

function offerCard (ctx, offer, held, full) {
  const deposit = Number(offer.deposit ?? ORDER_DEPOSIT)
  const card = el('div', 'flex flex-col gap-2 rounded-box border border-base-300 bg-base-200 p-3')
  const head = el('div', 'flex items-center gap-3')
  head.append(roundIcon(offer.item), el('span', 'text-lg font-semibold', orderText(ctx.board, offer)))
  card.append(head, money('Reward: :count silver', offer.reward), money('Deposit: :count silver, back when you deliver.', deposit))
  card.appendChild(button(held ? t('Taken') : t('Take the order'), {
    cls: `mt-auto w-full ${held ? 'btn-neutral' : 'btn-primary'} ${!held && (full || Number(ctx.team.silver) < deposit) ? 'opacity-50' : ''}`,
    iconName: held ? 'check' : null,
    disabled: !!held,
    data: { orderTake: offer.id },
    onClick: (b) => ctx.act('take_order', { order: offer.id }, b),
  }))
  return card
}

function heldRow (ctx, o) {
  const row = el('div', `flex flex-col gap-2 rounded-box border p-3 ${o.here ? 'border-primary bg-base-300' : 'border-base-300 bg-base-200'}`)
  const head = el('div', 'flex items-center gap-3')
  const text = el('div', 'flex min-w-0 flex-1 flex-col')
  text.append(el('span', 'text-lg font-semibold', orderText(ctx.board, o)), money('Reward: :count silver', o.reward), el('span', 'text-sm text-base-content/80', t('You have :have of :count.', { have: o.have, count: o.qty })))
  head.append(roundIcon(o.item), text)
  const actions = el('div', 'flex flex-wrap gap-2')
  if (o.here) {
    actions.appendChild(button(t('Deliver'), { cls: `btn-primary flex-1 ${o.have < o.qty ? 'opacity-50' : ''}`, iconName: 'check', data: { orderDeliver: o.id }, onClick: (b) => ctx.act('deliver', { order: o.id }, b) }))
  }
  actions.appendChild(button(t('Drop'), { cls: 'btn-neutral', data: { orderDrop: o.id }, onClick: (b) => ctx.act('drop_order', { order: o.id }, b) }))
  row.append(head, actions, el('p', 'text-sm text-base-content/70', t('Dropping it loses your :count silver deposit.', { count: o.deposit })))
  return row
}

export const orders = {
  key: baseKey,
  render (ctx) {
    const team = ctx.team
    const city = stopAt(ctx.board, team.stop)
    const held = heldOrders(team, ctx.board)
    const full = held.length >= MAX_ORDERS
    const offers = el('div', 'grid gap-2 sm:grid-cols-2')
    for (const offer of cityOffers(ctx.board, team.stop)) offers.appendChild(offerCard(ctx, offer, held.find(o => o.id === offer.id), full))
    const mine = el('div', 'flex flex-col gap-2')
    mine.appendChild(el('h2', 'text-sm font-semibold uppercase tracking-widest text-base-content/70', t('Your orders')))
    if (held.length) mine.append(...held.map(o => heldRow(ctx, o)))
    else mine.appendChild(el('p', 'text-base text-base-content/80', t('You carry no orders yet. You can carry two.')))
    return screen('orders', 'mx-auto w-full max-w-4xl',
      backBar(ctx, t('Orders')),
      el('p', 'text-base text-base-content/80', t('Bring the goods to the city on the order. You pay a deposit now and get it back with the reward.')),
      el('h2', 'text-sm font-semibold uppercase tracking-widest text-base-content/70', t('Orders in :city', { city: city?.name ?? '' })),
      offers,
      mine,
    )
  },
}
