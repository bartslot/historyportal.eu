/**
 * D1, the lay phase. The top line says where the team is (F2), then "Roads from {city}" (highlighted) and
 * "Other roads". Every road is a row (`[data-road]`) of one height (F8) with the three animal buttons
 * (`[data-lay]`, 44 px); a taken road shows the animal and the team that laid it, greyed, names cut with an
 * ellipsis. After laying, the row stays and the line under the top line says where your animal is.
 */
import { t } from '../../i18n.js'
import { ANIMALS, ANIMAL_LABELS, ANIMAL_WORDS, cityOf, laidBy, roadLabel } from '../shared/format.js'
import { animalBadge, flagToken } from '../shared/icons.js'
import { teamLabel } from './join.js'
import { button, el, screen } from './ui.js'

const cityName = (ctx, id) => t(cityOf(ctx.board, id)?.name ?? id)

function takenBy (ctx, taken) {
  const team = ctx.state.teams.find(tm => tm.flag === taken.flag) ?? { flag: taken.flag }
  const who = el('span', 'flex min-w-0 max-w-[42%] shrink items-center gap-2 text-sm text-base-content/80')
  who.append(
    animalBadge(ctx.cfg.image_url, taken.animal, { size: 32, label: t(ANIMAL_LABELS[taken.animal]) }),
    flagToken(ctx.cfg.flag_url, ctx.flags, taken.flag, { size: 32 }),
    el('span', 'truncate', teamLabel(ctx, team)),
  )
  return who
}

function row (ctx, road, near) {
  const taken = ctx.state.roads?.[road.id]
  const edge = near ? 'border-2 border-primary' : 'border border-base-300'
  const li = el('li', `flex h-14 items-center gap-3 overflow-hidden rounded-box ${edge} px-3 ${taken ? 'bg-base-200' : ''}`)
  li.dataset.road = road.id
  if (near) li.dataset.near = ''
  if (taken) li.dataset.taken = ''
  li.appendChild(el('span', `min-w-0 flex-1 truncate text-base font-semibold ${taken ? 'text-base-content/70' : ''}`, roadLabel(road, id => cityName(ctx, id))))
  if (taken) {
    li.appendChild(takenBy(ctx, taken))
    return li
  }
  const choices = el('span', 'flex shrink-0 gap-2')
  for (const animal of ANIMALS) {
    const name = t(ANIMAL_LABELS[animal])
    const pick = button('', {
      cls: 'btn-outline border-base-300 p-0',
      data: { lay: animal },
      aria: name,
      content: animalBadge(ctx.cfg.image_url, animal, { size: 36, cls: '' }),
      disabled: !!ctx.team.laid,
      onClick: (b) => ctx.act('lay', { road: road.id, animal }, b),
    })
    pick.title = name
    pick.style.width = '44px'
    choices.appendChild(pick)
  }
  li.appendChild(choices)
  return li
}

function headline (ctx) {
  const mine = laidBy(ctx.state, ctx.team.flag)
  if (mine) {
    const road = ctx.board.roads.find(r => r.id === mine.road)
    return t('Your :animals are on :road. Wait for the travel.', { animals: t(ANIMAL_WORDS[mine.animal]), road: roadLabel(road, id => cityName(ctx, id)) })
  }
  if (ctx.board.roads.every(r => ctx.state.roads?.[r.id])) return t('All roads are taken. Travel comes next.')
  return t('Lay one animal on a road.')
}

function line (ctx) {
  const p = el('p', 'min-h-[3em] text-base', headline(ctx))   // two lines at line-height 1.5 (lh needs Safari 16.4)
  p.dataset.layLine = ''
  return p
}

function section (ctx, title, roads, near) {
  const list = el('ul', 'flex flex-col gap-2')
  for (const road of roads) list.appendChild(row(ctx, road, near))
  const part = el('section', 'flex flex-col gap-2')
  part.dataset.roads = near ? 'near' : 'other'
  part.append(el('h2', 'text-base font-semibold text-base-content/80', title), list)
  return part
}

export const lay = {
  key: (ctx) => JSON.stringify([ctx.state.round, ctx.team.city, ctx.team.laid, ctx.state.roads, ctx.state.teams.map(tm => tm.name ?? null)]),
  render (ctx) {
    const city = cityName(ctx, ctx.team.city)
    const roads = ctx.board.roads ?? []
    const isNear = r => r.a === ctx.team.city || r.b === ctx.team.city
    return screen('lay', 'mx-auto w-full max-w-2xl',
      el('h1', 'text-xl font-semibold', t('You are in :city.', { city })),
      line(ctx),
      section(ctx, t('Roads from :city', { city }), roads.filter(isNear), true),
      section(ctx, t('Other roads'), roads.filter(r => !isNear(r)), false),
    )
  },
}
