/**
 * D2, the travel phase: "You are in Saray." One row per road from here ("To Astrakhan" and its animal) with
 * its button (`[data-move]`): "Go, 1 horse card" when the team holds that card, else greyed with why. The
 * seals below as chips. A row to a city the team has no seal for says "New seal" (F11). When no row is
 * enabled, a line says so; in the last round it says the game ends (F6).
 */
import { t } from '../../i18n.js'
import { ANIMAL_LABELS, cityOf, travelOptions } from '../shared/format.js'
import { animalBadge, icon } from '../shared/icons.js'
import { button, el, screen } from './ui.js'

const GO = { camels: 'Go, 1 camel card', horses: 'Go, 1 horse card', donkeys: 'Go, 1 donkey card' }
const NO_CARD = { camels: 'You have no camels.', horses: 'You have no horses.', donkeys: 'You have no donkeys.' }

const cityName = (ctx, id) => t(cityOf(ctx.board, id)?.name ?? id)
const isNewSeal = (ctx, city) => city !== ctx.board.start && !(ctx.team.seals ?? []).includes(city)

function row (ctx, { road, to, animal, ok, why }) {
  const li = el('li', 'flex flex-col gap-2 rounded-box border border-base-300 p-3')
  li.dataset.road = road.id
  const head = el('div', 'flex items-center gap-3')
  head.appendChild(el('span', 'min-w-0 flex-1 text-lg font-semibold', t('To :city', { city: cityName(ctx, to) })))
  if (isNewSeal(ctx, to)) {
    const chip = el('span', 'inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-primary px-3 text-sm font-semibold text-primary')
    chip.dataset.newSeal = ''
    chip.append(icon('seal', 18), el('span', '', t('New seal')))
    head.appendChild(chip)
  }
  if (animal) head.appendChild(animalBadge(ctx.cfg.image_url, animal, { size: 44, label: t(ANIMAL_LABELS[animal]) }))
  const text = ok ? t(GO[animal]) : why === 'no_card' ? t(NO_CARD[animal]) : t('No animal on this road.')
  const go = button(text, {
    cls: `w-full text-base ${ok ? 'btn-primary' : ''}`,
    data: { move: to },
    disabled: !ok,
    onClick: (b) => ctx.act('move', { city: to }, b),
  })
  // Greyed, yet the reason stays readable (DaisyUI's disabled text is 20 %, below the AA floor).
  if (!ok) go.style.setProperty('--btn-fg', 'color-mix(in oklch, var(--color-base-content) 75%, #0000)')
  li.append(head, go)
  return li
}

function seals (ctx) {
  const box = el('section', 'flex flex-col gap-2')
  box.appendChild(el('h2', 'text-base font-semibold', t('Your seals')))
  if (!ctx.team.seals?.length) {
    box.appendChild(el('p', 'text-base text-base-content/80', t('No seals yet.')))
    return box
  }
  const chips = el('div', 'flex flex-wrap gap-2')
  for (const id of ctx.team.seals) {
    const chip = el('span', 'inline-flex h-8 items-center gap-1.5 rounded-full bg-base-300 px-3 text-sm font-semibold')
    chip.dataset.seal = id
    chip.append(icon('seal', 18), el('span', '', cityName(ctx, id)))
    chips.appendChild(chip)
  }
  box.appendChild(chips)
  return box
}

const stuckLine = (ctx) => ctx.state.round >= (ctx.board.rounds ?? 3)
  ? t('No moves left. The game ends after this round.')
  : t('You cannot move now. Wait for the next round.')

export const travel = {
  key: (ctx) => JSON.stringify([ctx.state.round, ctx.team.city, ctx.team.hand, ctx.team.seals, ctx.state.roads]),
  render (ctx) {
    const options = travelOptions(ctx.board, ctx.state, ctx.team)
    const list = el('ul', 'flex flex-col gap-2')
    options.forEach(o => list.appendChild(row(ctx, o)))
    return screen('travel', 'mx-auto w-full max-w-2xl',
      el('h1', 'font-history text-3xl font-semibold', t('You are in :city.', { city: cityName(ctx, ctx.team.city) })),
      list,
      options.some(o => o.ok) ? null : el('p', 'text-base font-semibold', stuckLine(ctx)),
      seals(ctx),
    )
  },
}
