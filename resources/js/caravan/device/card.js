/**
 * An event card: land-coloured, its title, three option buttons A/B/C with what each costs. After the
 * choice the result shows on the same card (the die face when the server rolled, the changes as chips)
 * with an OK button. The effects are the server's; this only shows them.
 */
import { t, tn } from '../../i18n.js'
import { cardText } from '../shared/cards.js'
import { ITEM_LABELS, LAND_COLOURS, LAND_LABELS, changeList, signed } from '../shared/format.js'
import { HUD_IMAGES, icon, imgIcon } from '../shared/icons.js'
import { button, el, screen } from './ui.js'

const SVG = 'http://www.w3.org/2000/svg'
const L = 16
const C = 30
const R = 44
const PIPS = {
  1: [[C, C]],
  2: [[L, L], [R, R]],
  3: [[L, L], [C, C], [R, R]],
  4: [[L, L], [R, L], [L, R], [R, R]],
  5: [[L, L], [R, L], [C, C], [L, R], [R, R]],
  6: [[L, L], [R, L], [L, C], [R, C], [L, R], [R, R]],
}

/** A flat die face showing `n` (1..6). */
export function dieFace (n, size = 64) {
  const svg = document.createElementNS(SVG, 'svg')
  svg.setAttribute('viewBox', '0 0 60 60')
  svg.setAttribute('width', String(size))
  svg.setAttribute('height', String(size))
  svg.setAttribute('role', 'img')
  svg.setAttribute('aria-label', t('The die shows :n', { n }))
  svg.dataset.roll = String(n)
  const face = document.createElementNS(SVG, 'rect')
  Object.entries({ x: 2, y: 2, width: 56, height: 56, rx: 12 }).forEach(([k, v]) => face.setAttribute(k, String(v)))
  face.style.fill = 'var(--color-base-content)'
  svg.appendChild(face)
  for (const [cx, cy] of PIPS[n] ?? []) {
    const pip = document.createElementNS(SVG, 'circle')
    pip.setAttribute('cx', String(cx))
    pip.setAttribute('cy', String(cy))
    pip.setAttribute('r', '5.5')
    pip.style.fill = 'var(--color-base-100)'
    svg.appendChild(pip)
  }
  return svg
}

function chipLabel ({ key, amount }) {
  const count = signed(amount)
  if (key === 'silver') return t(':count silver', { count })
  if (key === 'health') return tn(':count heart|:count hearts', amount, { count })
  if (key === 'provisions') return tn(':count provision|:count provisions', amount, { count })
  return t(':count :item', { count, item: t(ITEM_LABELS[key] ?? key) })
}

function chip (change) {
  const c = el('span', 'inline-flex h-8 items-center gap-2 rounded-full bg-base-300 px-3 text-base font-semibold tabular-nums')
  const pic = change.key === 'silver' ? imgIcon(HUD_IMAGES.silver, 18)
    : change.key === 'health' ? imgIcon(HUD_IMAGES.health, 18)
      : icon(change.key, 18)
  c.append(pic, el('span', '', chipLabel(change)))
  c.dataset.change = change.key
  return c
}

function letter (option) {
  const b = el('span', 'inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-base font-bold uppercase text-primary-content', option)
  return b
}

function optionButton (ctx, option, text) {
  const b = el('button', 'btn btn-neutral h-auto w-full justify-start gap-3 py-1 text-left text-base font-normal shadow-none')
  b.type = 'button'
  b.style.minHeight = '44px'
  b.dataset.option = option
  b.append(letter(option), el('span', 'flex-1', t(text)))
  b.addEventListener('click', () => ctx.choose(option, b))
  return b
}

/** A card the caravan's own kit cancelled before anyone chose (the server's `cancelled_by`). */
const CANCELLED = {
  spare_axle: 'Your spare axle fixed it. It is used up now.',
  donkeys: 'Your donkeys know the snow. Nothing happens.',
}

function outcome (ctx, res, words) {
  const box = el('div', 'flex flex-col gap-3')
  if (res.cancelled_by) {
    box.append(
      el('p', 'text-lg font-semibold', t(CANCELLED[res.cancelled_by] ?? 'Nothing happened. Your caravan rides on.')),
      button(t('OK'), { cls: 'btn-primary w-full text-lg', data: { action: 'card-ok' }, onClick: () => ctx.closeResult() }),
    )
    return box
  }
  const chosen = el('div', 'flex items-center gap-3 rounded-box border border-primary p-3 text-base')
  chosen.append(letter(res.option), el('span', 'flex-1', t(words.options[res.option] ?? '')))
  box.appendChild(chosen)
  if (Number.isInteger(res.roll)) {
    const roll = el('div', 'flex items-center gap-3')
    roll.append(dieFace(res.roll), el('span', 'text-xl font-semibold', t('You rolled :n.', { n: res.roll })))
    box.appendChild(roll)
  }
  const changes = changeList(res.changes)
  if (changes.length) {
    const chips = el('div', 'flex flex-wrap gap-2')
    chips.append(...changes.map(chip))
    box.appendChild(chips)
  }
  if (res.caught) box.appendChild(el('p', 'text-lg font-semibold text-warning', t('Caught! Your caravan is sent back.')))
  else if (!changes.length) box.appendChild(el('p', 'text-base', t('Nothing happened. Your caravan rides on.')))
  box.appendChild(button(t('OK'), { cls: 'btn-primary w-full text-lg', data: { action: 'card-ok' }, onClick: () => ctx.closeResult() }))
  return box
}

export const card = {
  key: (ctx) => JSON.stringify([ctx.team?.card, ctx.result]),
  render (ctx) {
    const res = ctx.result
    const pending = res ? { id: res.id, land: res.land } : ctx.team.card
    const words = cardText(pending?.id)
    const box = el('article', 'w-full max-w-xl overflow-hidden rounded-box border border-base-300 bg-base-200')
    const head = el('header', 'flex flex-col gap-1 px-5 py-4 text-primary-content')
    head.style.background = LAND_COLOURS[pending?.land] ?? LAND_COLOURS.steppe
    head.append(el('span', 'text-xs font-semibold uppercase tracking-widest', t(LAND_LABELS[pending?.land] ?? '')), el('h1', 'font-history text-3xl font-semibold text-primary-content', t(words.title)))
    const body = el('div', 'flex flex-col gap-2 p-5')
    if (res) {
      body.appendChild(outcome(ctx, res, words))
    } else {
      body.appendChild(el('p', 'text-base text-base-content/80', t('What does your caravan do?')))
      const options = Array.isArray(pending?.options) && pending.options.length ? pending.options : ['a', 'b', 'c']
      for (const o of options) body.appendChild(optionButton(ctx, o, words.options[o] ?? `Option ${String(o).toUpperCase()}`))
    }
    box.append(head, body)
    return screen('card', 'items-center justify-center', box)
  },
}
