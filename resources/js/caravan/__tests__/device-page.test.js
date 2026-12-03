/**
 * The device page booted against an in-memory server that answers per the contract: every screen renders,
 * taps send the right actions, refusals toast the server's message. Not the rules (the server's tests own
 * those), only that the page walks select -> name -> lobby -> lay -> travel -> finished (v2), and that a
 * team the teacher moved to another tablet is final for this one.
 */
import { describe, it, expect, vi, beforeAll } from 'vitest'

const flags = [{ id: 'contarini', family: 'Contarini', city: 'Venice', colours: ['#c00', '#fff'] }, { id: 'doria', family: 'Doria', city: 'Genoa' }]
const board = {
  cities: [
    { id: 'tana', name: 'Tana' },
    { id: 'saray', name: 'Saray' },
    { id: 'astrakhan', name: 'Astrakhan' },
  ],
  roads: [
    { id: 'tana-saray', a: 'tana', b: 'saray' },
    { id: 'tana-astrakhan', a: 'tana', b: 'astrakhan' },
    { id: 'astrakhan-saray', a: 'astrakhan', b: 'saray' },
  ],
  animals: ['camels', 'horses', 'donkeys'],
  rounds: 3,
  start: 'tana',
}
const NOW = Math.floor(Date.now() / 1000)

const server = {
  state: null,
  next: [],
  acts: [],
  joins: [],
  reset () {
    this.state = { code: 'K7QM', version: 1, phase: 'lobby', round: 0, ends_at: null, now: NOW, roads: {}, teams: [], flags_taken: ['doria'], events: [] }
  },
  bump (patch = {}, team = {}) {
    const s = this.state
    this.state = {
      ...s,
      ...patch,
      version: s.version + 1,
      teams: s.teams.map(tm => (tm.flag === 'contarini' ? { ...tm, ...team } : tm)),
    }
  },
}

const ok = (body) => Promise.resolve({ status: 200, ok: true, json: () => Promise.resolve(body) })
const no = (status, body) => Promise.resolve({ status, ok: false, json: () => Promise.resolve(body) })

function fakeFetch (url, init = {}) {
  const body = init.body ? JSON.parse(init.body) : {}
  if (url.startsWith('/state')) {
    const since = Number(new URL(url, 'http://x').searchParams.get('since'))
    return ok(since === server.state.version ? { unchanged: true } : { state: server.state })
  }
  if (url === '/join') {
    server.joins.push(body)
    if (body.flag === 'doria') return no(409, { error: 'flag_taken', message: 'Another team took this flag.' })
    if (body.name === 'Bears') return no(409, { error: 'name_taken', message: 'Another team already has that name.' })
    server.state = {
      ...server.state,
      version: server.state.version + 1,
      flags_taken: [...server.state.flags_taken, body.flag],
      teams: [{ flag: body.flag, name: body.name ?? null, epoch: 0, released: false, city: 'tana', hand: { camels: 0, horses: 0, donkeys: 0 }, laid: false, seals: [] }],
    }
    return ok({ flag: body.flag, token: 'tok', state: server.state })
  }
  if (url === '/act') {
    server.acts.push(body)
    const step = server.next.shift()
    if (!step) return no(409, { error: 'wrong_phase', message: 'You cannot do that now.' })
    if (step.refuse) return no(409, step.refuse)
    server.bump(step.patch ?? {}, step.team ?? {})
    return ok({ state: server.state, result: step.result ?? {} })
  }
  return no(404, {})
}

const $ = (sel) => document.querySelector(sel)
const $$ = (sel) => [...document.querySelectorAll(sel)]
const screenIs = (name) => vi.waitFor(() => expect($('[data-screen]')?.dataset.screen).toBe(name), { timeout: 2000, interval: 10 })
const click = (sel) => { const n = $(sel); expect(n, sel).toBeTruthy(); n.click() }
const flush = () => new Promise(r => setTimeout(r, 20))

beforeAll(async () => {
  server.reset()
  document.head.innerHTML = '<meta name="csrf-token" content="csrf">'
  document.body.innerHTML = '<main data-caravan-device></main>'
  window.CARAVAN_DEVICE = { code: 'K7QM', locale: 'en', poll_ms: 15, urls: { state: '/state', join: '/join', act: '/act' }, board, flags, flag_url: '/flags', image_url: '/img' }
  globalThis.fetch = vi.fn(fakeFetch)
  await import('../../caravan-device.js')
})

describe('device page', () => {
  it('walks a team through the whole game', async () => {
    await screenIs('select')
    expect($('[data-flag="doria"]').hasAttribute('data-taken')).toBe(true)
    expect($('[data-action="ready"]').disabled).toBe(true)

    // Every flag taken: nothing to pick (D4); a freed flag opens again.
    server.bump({ flags_taken: ['doria', 'contarini'] })
    await vi.waitFor(() => expect($('[data-screen]').textContent).toContain('This game is full. Ask your teacher.'))
    expect($('[data-action="ready"]')).toBe(null)
    server.bump({ flags_taken: ['doria'] })
    await vi.waitFor(() => expect($('[data-flag="contarini"]').hasAttribute('data-taken')).toBe(false))

    click('[data-flag="contarini"]')
    click('[data-action="ready"]')
    // Ready opens the name step (D61): one field, the family as its placeholder, at most 16 characters.
    await screenIs('name')
    expect(server.joins).toEqual([])
    const field = $('[data-team-name]')
    expect([field.placeholder, field.maxLength, field.autocomplete]).toEqual(['Contarini', 16, 'off'])
    // A name another team has: the server's words under the field, and the flag stays chosen.
    field.value = 'Bears'
    click('[data-action="name-go"]')
    await vi.waitFor(() => expect($('[data-name-error]').textContent).toBe('Another team already has that name.'))
    expect($('[data-screen]').dataset.screen).toBe('name')
    field.value = '  Wolves '
    click('[data-action="name-go"]')
    await screenIs('lobby')
    expect(server.joins.at(-1)).toEqual({ flag: 'contarini', name: 'Wolves' })
    expect(JSON.parse(localStorage.getItem('caravan:K7QM'))).toEqual({ flag: 'contarini', token: 'tok', epoch: 0 })
    expect($('[data-screen="lobby"] h1').textContent).toBe('Wolves')
    // F9: the game in three lines.
    expect($$('[data-screen="lobby"] [data-rules] li').map(n => n.textContent)).toEqual(['1Lay an animal on any road. Roads from your city help you most.', '2In Travel, go along a road with an animal: pay 1 card of that animal.', '3Every new city gives a seal.'])

    // Start: the lay phase, a hand of 5, every road a row with the three animals; the bar ticks the seconds
    // on the server's clock (`now`), not this one's.
    server.bump({ phase: 'lay', round: 1, ends_at: NOW + 60, now: NOW }, { hand: { camels: 2, horses: 2, donkeys: 1 } })
    await screenIs('lay')
    expect($('header[data-phase]').dataset.phase).toBe('lay')
    expect($('header').textContent).toContain('Round 1 of 3')
    expect($('header').textContent).toContain('Lay your animals')
    expect(['camels', 'horses', 'donkeys'].map(a => $(`[data-hand="${a}"]`).textContent)).toEqual(['2', '2', '1'])
    const seconds = Number($('[data-seconds]').textContent)
    expect(seconds).toBeGreaterThan(55)
    expect(seconds).toBeLessThanOrEqual(60)
    // F2: where the team is, its own roads first and highlighted, then the others.
    expect($('[data-screen="lay"] h1').textContent).toBe('You are in Tana.')
    expect($('[data-lay-line]').textContent).toBe('Lay one animal on a road.')
    expect($('[data-roads="near"] h2').textContent).toBe('Roads from Tana')
    expect($$('[data-roads="near"] li[data-road]').map(n => n.dataset.road)).toEqual(['tana-saray', 'tana-astrakhan'])
    expect($$('[data-roads="near"] li[data-near]').length).toBe(2)
    expect($('[data-roads="other"] h2').textContent).toBe('Other roads')
    expect($$('[data-roads="other"] li[data-road]').map(n => n.dataset.road)).toEqual(['astrakhan-saray'])
    expect($$('[data-road="tana-saray"] [data-lay]').map(n => n.dataset.lay)).toEqual(['camels', 'horses', 'donkeys'])

    // Another team lays first: that row shows its animal and team, without buttons.
    server.state = { ...server.state, version: server.state.version + 1, teams: [...server.state.teams, { flag: 'doria', name: 'Bears', city: 'tana', hand: {}, laid: true, seals: [] }], roads: { 'tana-astrakhan': { animal: 'camels', flag: 'doria' } } }
    await vi.waitFor(() => expect($('[data-road="tana-astrakhan"]').hasAttribute('data-taken')).toBe(true))
    expect($('[data-road="tana-astrakhan"] [data-lay]')).toBe(null)
    expect($('[data-road="tana-astrakhan"]').textContent).toContain('Bears')

    // A road taken under this tap: the server's words in the toast, the buttons back on.
    server.next.push({ refuse: { error: 'road_taken', message: 'Another team already laid an animal on that road.' } })
    click('[data-road="tana-saray"] [data-lay="horses"]')
    await vi.waitFor(() => expect($('[data-toast]').textContent).toBe('Another team already laid an animal on that road.'))
    expect(server.acts.at(-1)).toEqual({ flag: 'contarini', action: 'lay', road: 'tana-saray', animal: 'horses' })
    await vi.waitFor(() => expect($('[data-road="tana-saray"] [data-lay="horses"]').disabled).toBe(false))

    // Laid: the line says where, every animal button is off.
    server.next.push({ patch: { roads: { ...server.state.roads, 'tana-saray': { animal: 'horses', flag: 'contarini' } } }, team: { laid: true } })
    click('[data-road="tana-saray"] [data-lay="horses"]')
    await vi.waitFor(() => expect($('[data-lay-line]').textContent).toBe('Your horses are on Tana – Saray. Wait for the travel.'))
    expect($$('[data-lay]').every(n => n.disabled)).toBe(true)

    // Travel: a row per road from Tana; Go where the team holds the animal's card, the reason where not.
    server.bump({ phase: 'travel', ends_at: NOW + 90 }, { laid: false })
    await screenIs('travel')
    expect($('header[data-phase]').dataset.phase).toBe('travel')
    expect($('[data-screen="travel"] h1').textContent).toBe('You are in Tana.')
    expect($('[data-move="saray"]').disabled).toBe(false)
    expect($('[data-move="saray"]').textContent).toBe('Go, 1 horse card')
    expect($('[data-move="astrakhan"]').disabled).toBe(false)
    expect($('[data-move="astrakhan"]').textContent).toBe('Go, 1 camel card')
    expect($('[data-screen="travel"]').textContent).toContain('No seals yet.')
    // F11: both cities would be a new seal.
    expect($('[data-road="tana-saray"] [data-new-seal]').textContent).toBe('New seal')
    expect($('[data-road="tana-astrakhan"] [data-new-seal]')).toBeTruthy()

    // Without camel cards the Astrakhan row says why, greyed.
    server.bump({}, { hand: { camels: 0, horses: 2, donkeys: 1 } })
    await vi.waitFor(() => expect($('[data-move="astrakhan"]').disabled).toBe(true))
    expect($('[data-move="astrakhan"]').textContent).toBe('You have no camels.')

    server.next.push({ team: { city: 'saray', hand: { camels: 0, horses: 1, donkeys: 1 }, seals: ['saray'] }, patch: { events: [{ id: 1, type: 'seal', flag: 'contarini', city: 'saray' }] } })
    click('[data-move="saray"]')
    await vi.waitFor(() => expect($('[data-screen="travel"] h1').textContent).toBe('You are in Saray.'))
    expect(server.acts.at(-1)).toEqual({ flag: 'contarini', action: 'move', city: 'saray' })
    expect($('[data-seal="saray"]').textContent).toBe('Saray')
    expect($('[data-hand="horses"]').textContent).toBe('1')
    // From Saray: back to Tana on the horses, Astrakhan has no animal.
    expect($('[data-move="tana"]').disabled).toBe(false)
    expect($('[data-move="astrakhan"]').textContent).toBe('No animal on this road.')
    // Tana is the start, Saray is sealed: neither is new; Astrakhan still is.
    expect($('[data-road="tana-saray"] [data-new-seal]')).toBe(null)
    expect($('[data-road="astrakhan-saray"] [data-new-seal]')).toBeTruthy()
    // F6: stuck in the last round, the line says the game ends.
    server.bump({ round: 3 }, { hand: { camels: 0, horses: 0, donkeys: 0 } })
    await vi.waitFor(() => expect($('[data-screen="travel"]').textContent).toContain('No moves left. The game ends after this round.'))

    // The end: the place by seals.
    server.bump({ phase: 'finished', ends_at: null })
    await screenIs('finished')
    expect($('[data-podium]')).toBeTruthy()
    expect($('[data-seals]').dataset.seals).toBe('1')
    expect($('[data-screen="finished"]').textContent).toContain('Place 1 of 2')
    expect($('header[data-phase]')).toBe(null)

    // The teacher moves the team to another tablet: final for this one (D14).
    server.bump({ phase: 'travel', flags_taken: ['doria'] }, { released: true, epoch: 1 })
    await screenIs('select')
    await vi.waitFor(() => expect($('[data-toast]').textContent).toBe('Your teacher moved your team to another tablet.'))
    expect($('[data-moved="contarini"]').textContent).toContain('This team plays on another tablet now.')
    expect(localStorage.getItem('caravan:K7QM:moved')).toBe('contarini')
    expect(localStorage.getItem('caravan:K7QM')).toBe(null)
    await flush()
  })
})
