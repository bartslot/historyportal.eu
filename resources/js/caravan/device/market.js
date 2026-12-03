/**
 * The market (the market picture and its merchant; provisions first, then a row per good, round minus to
 * sell and plus to buy, one unit a tap) and the same rows as a village's small stall on the road. Prices
 * are the server's (`team.prices.here`: they move as the class trades); one that changed shows a small
 * arrow for a few seconds (`ctx.moves`), and each good says what it fetches in the next city.
 * A row that cannot be afforded is dimmed but stays tappable: the server's refusal says why.
 */
import { t } from '../../i18n.js'
import { GOODS, ITEM_LABELS, priceHere, stopAt, tradeAhead } from '../shared/format.js'
import { HUD_IMAGES, icon, imgIcon, roundIcon } from '../shared/icons.js'
import { NARROW_PICTURE, backBar, el, picture, roundButton, screen } from './ui.js'
import { priceKey } from './route.js'

function priceTag (label, price, move) {
  const tag = el('span', 'flex items-center gap-1 text-sm text-base-content/80 tabular-nums')
  tag.append(el('span', '', label), imgIcon(HUD_IMAGES.silver, 14), el('span', 'font-semibold text-base-content', price))
  if (move) {
    const arrow = el('span', 'inline-flex text-primary')
    arrow.dataset.priceMove = move
    arrow.append(icon(move, 14), el('span', 'sr-only', t(move === 'up' ? 'The price went up.' : 'The price went down.')))
    tag.appendChild(arrow)
  }
  return tag
}

function control (ctx, kind, item, price, dim) {
  const col = el('div', 'flex w-20 flex-col items-center gap-1')
  if (!Number.isFinite(price)) {
    col.appendChild(el('span', 'text-center text-sm text-base-content/60', t('Not sold here')))
    return col
  }
  const isBuy = kind === 'buy'
  const label = t(isBuy ? 'Buy :item' : 'Sell :item', { item: t(ITEM_LABELS[item]) })
  const b = roundButton(isBuy ? 'plus' : 'minus', label, {
    cls: `${isBuy ? 'btn-primary' : 'btn-neutral'} ${dim ? 'opacity-50' : ''}`,
    data: { [kind]: item },
    onClick: (btn) => ctx.act(kind, { item }, btn),
  })
  col.append(b, priceTag(isBuy ? t('Buy') : t('Sell'), price, ctx.moves?.[item]?.[kind]))
  return col
}

/**
 * "In Astrakhan: 6" and, only when that beats buying here, a green "+3 each" (fix round 5, D51: the next city,
 * not the best one ahead, which sent every team to Almaliq). Never a red number: on goods a team already
 * holds, "-3" read as "you lose 3" (D41). One line, under the whole row.
 */
function tradeLine (ctx, item) {
  const ahead = tradeAhead(ctx.team, item)
  if (!ahead) return null
  const line = el('p', 'flex items-center gap-x-2 whitespace-nowrap pl-14 text-sm text-base-content/80 tabular-nums')
  line.dataset.trade = item
  line.appendChild(el('span', '', t('In :city: :price', { city: stopAt(ctx.board, ahead.city)?.name ?? '', price: ahead.price })))
  if (ahead.gain) line.appendChild(el('span', 'font-semibold text-success', t('+:count each', { count: ahead.gain })))
  return line
}

/**
 * One row: the good's round icon, its name and what you own, then sell (minus) and buy (plus); the trade
 * line, when there is one, below them across the row (the name column is too narrow on a phone).
 */
export function goodsRow (ctx, item, { owned, buy, sell = undefined, trade = null }) {
  const row = el('div', 'flex flex-col gap-1 rounded-box border border-base-300 bg-base-200 p-3')
  const main = el('div', 'flex items-center gap-3')
  const name = el('div', 'flex min-w-0 flex-1 flex-col')
  name.append(el('span', 'text-lg font-semibold', t(ITEM_LABELS[item])), el('span', 'text-sm text-base-content/70', t('You have :count', { count: owned })))
  main.append(roundIcon(item), name)
  if (sell !== undefined) main.appendChild(control(ctx, 'sell', item, sell, owned <= 0))
  main.appendChild(control(ctx, 'buy', item, buy, Number(ctx.team.silver) < buy))
  row.appendChild(main)
  if (trade) row.appendChild(trade)
  return row
}

/** The bag: goods carried of what the animals can carry. */
export function bagMeter (team) {
  const box = el('div', 'flex flex-col gap-1')
  const cap = Number(team.capacity) || 0
  box.appendChild(el('span', 'text-sm text-base-content/80', cap > 0
    ? t('Bag: :load of :capacity goods', { load: team.load ?? 0, capacity: cap })
    : t('No animals yet. Buy some at the stable to carry goods.')))
  const bar = el('progress', 'progress progress-primary h-3 w-full')
  bar.max = Math.max(1, cap)
  bar.value = Math.min(Number(team.load) || 0, bar.max)
  box.appendChild(bar)
  return box
}

export const market = {
  key: priceKey,
  render (ctx) {
    const team = ctx.team
    const stop = stopAt(ctx.board, team.stop)
    const rows = el('div', 'flex flex-col gap-2')
    // Provisions first, with a sell button too: on a phone the row shows without scrolling, and a team that
    // spent everything on food can sell some back for animals.
    rows.appendChild(goodsRow(ctx, 'provisions', { owned: team.provisions ?? 0, ...priceHere(team, 'provisions') }))
    rows.appendChild(el('p', 'text-sm text-base-content/70', t('Provisions feed your animals on the road. They take no room in the bag.')))
    rows.appendChild(bagMeter(team))
    for (const item of GOODS) {
      rows.appendChild(goodsRow(ctx, item, { owned: team.goods?.[item] ?? 0, ...priceHere(team, item), trade: tradeLine(ctx, item) }))
    }
    const body = el('div', 'grid gap-4 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]')
    body.append(picture(`${ctx.cfg.image_url}/tana-market.webp`, { cutout: `${ctx.cfg.image_url}/merchant-tana.webp`, land: stop?.land, cls: NARROW_PICTURE }), rows)
    return screen('market', 'mx-auto w-full max-w-6xl', backBar(ctx, t('Market')), body)
  },
}

/** A village on the road: provisions for sale, any good bought from you at one price (the server's `prices.here`). */
export function villageStall (ctx) {
  const team = ctx.team
  const box = el('div', 'flex flex-col gap-2')
  box.appendChild(el('h2', 'text-sm font-semibold uppercase tracking-widest text-base-content/70', t('Village market')))
  box.appendChild(goodsRow(ctx, 'provisions', { owned: team.provisions ?? 0, buy: priceHere(team, 'provisions').buy }))
  for (const item of GOODS) {
    if ((team.goods?.[item] ?? 0) > 0) box.appendChild(goodsRow(ctx, item, { owned: team.goods[item], buy: null, sell: priceHere(team, item).sell }))
  }
  return box
}
