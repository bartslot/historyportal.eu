/**
 * Before the road: the character select (Mario Kart style: a grid of the merchant families' flags, a tap
 * selects and shows the banner large, Ready confirms; a taken flag is dimmed with a lock and a tick), the
 * team's name (typed after Ready, D61: the class screen shows it) and the lobby (your banner and name,
 * the three rules lines (F9), waiting for the teacher, the other teams arriving live).
 */
import { t, tn } from '../../i18n.js'
import { RULES, flagInfo, takenFlags } from '../shared/format.js'
import { flagBanner, flagToken, roundIcon } from '../shared/icons.js'
import { button, el, screen } from './ui.js'

function tile (ctx, id, taken) {
  const info = flagInfo(ctx.flags, id)
  const selected = ctx.selected === id && !taken
  const b = el('button', `relative flex flex-col items-center gap-1 rounded-box border-2 p-2 text-center ${selected ? 'border-primary bg-base-300' : 'border-base-300 bg-base-200'} ${taken ? 'cursor-not-allowed' : ''}`)
  b.type = 'button'
  b.dataset.flag = id
  b.setAttribute('aria-pressed', String(selected))
  if (taken) {
    b.dataset.taken = ''
    b.disabled = true
  }
  // Dim the family, not the lock: a taken flag still says plainly that it is taken.
  const face = el('span', `flex w-full flex-col items-center gap-1 ${taken ? 'opacity-35' : ''}`)
  face.append(
    flagBanner(ctx.cfg.flag_url, ctx.flags, id, 'h-20 w-28'),
    el('span', 'w-full truncate text-sm font-semibold', info.family),
    el('span', 'w-full truncate text-xs text-base-content/70', info.city),
  )
  b.appendChild(face)
  if (taken) {
    const marks = el('span', 'absolute right-1.5 top-1.5 flex gap-1')
    marks.append(roundIcon('lock', { size: 28, cls: 'bg-base-content text-base-100' }), roundIcon('check', { size: 28, cls: 'bg-success text-success-content' }))
    b.appendChild(marks)
  }
  b.addEventListener('click', () => ctx.pick(id))
  return b
}

function preview (ctx, full) {
  const panel = el('div', 'flex flex-col items-center gap-3 rounded-box border border-base-300 bg-base-200 p-4 text-center md:w-80 md:shrink-0')
  // Every family has a tablet already: nothing to pick, and the teacher can free a flag on the board.
  if (full) {
    panel.append(roundIcon('lock', { size: 64 }), el('p', 'text-lg font-semibold', t('This game is full. Ask your teacher.')))
    return panel
  }
  if (!ctx.selected) {
    panel.append(roundIcon('pin', { size: 64 }), el('p', 'text-base text-base-content/80', t('Tap a flag to choose your merchant family.')))
  } else {
    const info = flagInfo(ctx.flags, ctx.selected)
    panel.append(
      flagBanner(ctx.cfg.flag_url, ctx.flags, ctx.selected, 'h-40 w-full'),
      el('h2', 'font-history text-3xl font-semibold', info.family),
      info.city ? el('p', 'text-base text-base-content/80', t('Merchants of :city', { city: info.city })) : null,
    )
  }
  const ready = button(t('Ready'), { cls: 'btn-primary w-full text-lg', data: { action: 'ready' }, disabled: !ctx.selected, onClick: (b) => ctx.ready(b) })
  panel.append(ready, el('p', 'text-sm text-base-content/70', t('Once you are ready, this flag is yours for the whole game.')))
  return panel
}

/** Taken for this tablet: the flags other tablets hold, and the team the teacher moved off this one. */
const lockedFlags = (ctx) => new Set([...takenFlags(ctx.state), ...(ctx.lost ? [ctx.lost] : [])])

/** The team this tablet played before the teacher moved it: locked here for good, and why. */
function lostNote (ctx) {
  const note = el('div', 'flex items-center gap-3 rounded-box border border-base-300 bg-base-200 p-3')
  note.dataset.moved = ctx.lost
  const words = el('div', 'flex min-w-0 flex-1 flex-col')
  words.append(el('span', 'truncate text-base font-semibold', flagInfo(ctx.flags, ctx.lost).family), el('span', 'text-base text-base-content/80', t('This team plays on another tablet now.')))
  note.append(flagToken(ctx.cfg.flag_url, ctx.flags, ctx.lost, { size: 44 }), words)
  return note
}

export const select = {
  key: (ctx) => JSON.stringify([ctx.selected, ctx.lost, [...takenFlags(ctx.state)]]),
  render (ctx) {
    const taken = lockedFlags(ctx)
    const flags = ctx.flags ?? []
    const full = flags.length > 0 && flags.every(f => taken.has(f.id))
    const grid = el('div', 'grid flex-1 grid-cols-3 content-start gap-2 sm:grid-cols-4 lg:grid-cols-5')
    for (const f of flags) grid.appendChild(tile(ctx, f.id, taken.has(f.id)))
    const body = el('div', 'flex flex-col gap-4 md:flex-row md:items-start')
    body.append(grid, preview(ctx, full))
    return screen('select', 'mx-auto w-full max-w-6xl', el('h1', 'font-history text-3xl font-semibold', t('Choose your merchant family')), ctx.lost ? lostNote(ctx) : null, body)
  },
}

/** A team as the class sees it: the name its players typed, else its family. */
export const teamLabel = (ctx, team) => team?.name || flagInfo(ctx.flags, team?.flag).family

/**
 * "Name your team": one field (at most 16 characters, the family as the placeholder) and Go. An empty field
 * joins without a name. A name another team has shows the server's words under the field; the flag stays
 * chosen (caravan-device.js nameGo).
 */
export const name = {
  key: (ctx) => String(ctx.selected),
  render (ctx) {
    const info = flagInfo(ctx.flags, ctx.selected)
    const form = el('form', 'flex w-full max-w-md flex-col gap-2')
    form.noValidate = true
    const input = el('input', 'input input-bordered w-full text-lg')
    Object.assign(input, { type: 'text', maxLength: 16, placeholder: info.family, autocomplete: 'off', spellcheck: false, enterKeyHint: 'go' })
    input.style.height = '44px'
    input.setAttribute('autocapitalize', 'words')
    // iOS swaps a typed team name for a dictionary word on Go ("BearsBears" became "Bears ears").
    input.setAttribute('autocorrect', 'off')
    input.setAttribute('aria-label', t('Name your team'))
    input.dataset.teamName = ''
    const error = el('p', 'min-h-6 text-base text-error')
    error.dataset.nameError = ''
    error.setAttribute('aria-live', 'polite')
    const go = button(t('Go'), { cls: 'btn-primary w-full text-lg', data: { action: 'name-go' } })
    go.type = 'submit'
    input.addEventListener('input', () => { error.textContent = '' })
    form.append(input, error, go)
    form.addEventListener('submit', (e) => { e.preventDefault(); ctx.nameGo(go, input.value) })
    // The tablet's keyboard comes up at once: typing is the only thing to do here.
    setTimeout(() => input.focus({ preventScroll: true }), 0)
    return screen('name', 'mx-auto w-full max-w-4xl items-center justify-center text-center',
      flagBanner(ctx.cfg.flag_url, ctx.flags, ctx.selected, 'h-32 w-48'),
      el('h1', 'font-history text-4xl font-semibold', t('Name your team')),
      form,
    )
  },
}

function rules () {
  const list = el('ol', 'flex w-full max-w-md flex-col gap-1 text-left text-base')
  list.dataset.rules = ''
  RULES.forEach((line, i) => {
    const li = el('li', 'flex items-baseline gap-2')
    li.append(el('span', 'font-semibold tabular-nums text-base-content/70', `${i + 1}`), el('span', '', t(line)))
    list.appendChild(li)
  })
  return list
}

export const lobby = {
  key: (ctx) => JSON.stringify([ctx.me?.flag, (ctx.state?.teams ?? []).map(tm => [tm.flag, tm.name ?? null])]),
  render (ctx) {
    const info = flagInfo(ctx.flags, ctx.me.flag)
    const teams = ctx.state?.teams ?? []
    const mine = teams.find(tm => tm.flag === ctx.me.flag)
    const others = el('div', 'flex flex-wrap justify-center gap-3')
    for (const tm of teams) {
      const item = el('div', 'flex w-24 flex-col items-center gap-1')
      item.append(flagToken(ctx.cfg.flag_url, ctx.flags, tm.flag, { size: 56, cls: tm.flag === ctx.me.flag ? 'ring-2 ring-primary' : '' }), el('span', 'w-full truncate text-center text-sm', teamLabel(ctx, tm)))
      others.appendChild(item)
    }
    const wait = el('p', 'flex items-center gap-3 text-xl')
    wait.append(el('span', 'loading loading-dots loading-md text-primary'), el('span', '', t('Waiting for the teacher to start')))
    const badge = el('span', 'badge badge-outline h-8 px-3 font-mono text-sm tracking-widest', ctx.cfg.code)
    return screen('lobby', 'mx-auto w-full max-w-4xl items-center justify-center text-center',
      badge,
      flagBanner(ctx.cfg.flag_url, ctx.flags, ctx.me.flag, 'h-48 w-72'),
      el('h1', 'font-history text-4xl font-semibold', teamLabel(ctx, mine ?? ctx.me)),
      mine?.name ? el('p', 'text-base font-semibold text-base-content/80', info.family) : null,
      info.city ? el('p', 'text-lg text-base-content/80', t('Merchants of :city', { city: info.city })) : null,
      rules(),
      wait,
      el('h2', 'mt-4 text-sm font-semibold uppercase tracking-widest text-base-content/70', tn(':count team is ready|:count teams are ready', teams.length)),
      others,
    )
  },
}

