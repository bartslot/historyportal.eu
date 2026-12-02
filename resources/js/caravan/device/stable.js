/**
 * The stable: the stable picture and its trader, your animals with "Sell for N", and the four kinds as
 * cards (picture, what they carry, what they eat in each land, the price). Buying another kind sells the
 * old one first, and the card says so. Prices are the server's (`team.prices.here`: a horse fair halves
 * them, sick camels are not sold).
 */
import { t } from '../../i18n.js'
import { KINDS, KIND_IMAGES, KIND_LABELS, LANDS, LAND_COLOURS, LAND_LABELS, priceHere, stopAt } from '../shared/format.js'
import { roundIcon } from '../shared/icons.js'
import { NARROW_PICTURE, backBar, button, el, picture, screen } from './ui.js'
import { priceKey } from './route.js'

function eatsChips (ctx, kind) {
  const row = el('div', 'flex flex-wrap gap-1')
  for (const land of LANDS) {
    const n = ctx.board?.eats?.[land]?.[kind]
    const chip = el('span', 'inline-flex h-6 items-center gap-1 rounded-full px-2 text-xs font-semibold text-primary-content')
    chip.style.background = LAND_COLOURS[land]
    chip.append(el('span', '', t(LAND_LABELS[land])), el('span', 'tabular-nums', Number.isFinite(n) ? n : t('cannot go')))
    row.appendChild(chip)
  }
  return row
}

function animalImage (ctx, kind, cls) {
  const img = el('img', `select-none object-contain ${cls}`)
  img.src = `${ctx.cfg.image_url}/${KIND_IMAGES[kind]}`
  img.alt = t(KIND_LABELS[kind])
  img.draggable = false
  img.addEventListener('error', () => img.replaceWith(roundIcon('stable', { size: 64 })), { once: true })
  return img
}

function animalCard (ctx, kind) {
  const team = ctx.team
  const price = priceHere(team, kind).buy
  const own = team.transport === kind
  const card = el('div', `flex flex-col gap-2 rounded-box border p-3 ${own ? 'border-primary bg-base-300' : 'border-base-300 bg-base-200'}`)
  const head = el('div', 'flex items-center gap-3')
  const text = el('div', 'flex flex-col')
  text.append(el('span', 'text-lg font-semibold', t(KIND_LABELS[kind])), el('span', 'text-sm text-base-content/80', t('Carries :count goods', { count: ctx.board?.capacity?.[kind] ?? '?' })))
  head.append(animalImage(ctx, kind, 'h-16 w-20'), text)
  card.append(head, el('span', 'text-xs font-semibold uppercase tracking-widest text-base-content/70', t('Provisions per stop')), eatsChips(ctx, kind))
  const swap = !own && team.transport && team.transport !== 'none' && Number.isFinite(price)
  if (swap) {
    card.appendChild(el('p', 'text-sm text-base-content/80', t('Sells your :animals first for :price silver.', { animals: t(KIND_LABELS[team.transport]), price: priceHere(team, team.transport).sell ?? 0 })))
  }
  const label = own ? t('Your animals') : Number.isFinite(price) ? t('Buy for :price silver', { price }) : t('Not sold here')
  card.appendChild(button(label, {
    cls: `mt-auto w-full ${own ? 'btn-neutral' : 'btn-primary'} ${!own && Number(team.silver) < price ? 'opacity-50' : ''}`,
    iconName: own ? 'check' : null,
    disabled: own || !Number.isFinite(price),
    data: { transport: kind },
    onClick: (b) => ctx.act('buy_transport', { kind }, b),
  }))
  return card
}

function yours (ctx) {
  const team = ctx.team
  const box = el('div', 'flex items-center gap-3 rounded-box border border-base-300 bg-base-200 p-3')
  if (!team.transport || team.transport === 'none') {
    box.append(roundIcon('stable'), el('p', 'text-base', t('You have no animals yet. Buy some to leave the city.')))
    return box
  }
  const text = el('div', 'flex min-w-0 flex-1 flex-col')
  text.append(el('span', 'text-lg font-semibold', t('Your animals: :animals', { animals: t(KIND_LABELS[team.transport]) })), el('span', 'text-sm text-base-content/80', t('They carry :count goods.', { count: team.capacity ?? 0 })))
  box.append(animalImage(ctx, team.transport, 'h-12 w-16'), text)
  const value = priceHere(team, team.transport).sell
  if (Number.isFinite(value)) {
    box.appendChild(button(t('Sell for :price silver', { price: value }), { cls: 'btn-neutral', data: { action: 'sell-transport' }, onClick: (b) => ctx.act('sell_transport', {}, b) }))
  }
  return box
}

export const stable = {
  key: priceKey,
  render (ctx) {
    const stop = stopAt(ctx.board, ctx.team.stop)
    const cards = el('div', 'grid gap-2 sm:grid-cols-2')
    for (const kind of KINDS) cards.appendChild(animalCard(ctx, kind))
    const side = el('div', 'flex flex-col gap-2')
    side.append(yours(ctx), cards)
    const body = el('div', 'grid gap-4 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]')
    body.append(picture(`${ctx.cfg.image_url}/tana-stable.webp`, { cutout: `${ctx.cfg.image_url}/trader-tana.webp`, land: stop?.land, cls: NARROW_PICTURE }), side)
    return screen('stable', 'mx-auto w-full max-w-6xl', backBar(ctx, t('Stable')), body)
  },
}
