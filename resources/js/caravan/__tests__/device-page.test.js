/**
 * The device page booted against an in-memory server that answers per the contract: every screen renders,
 * taps send the right actions, refusals toast the server's message. Not the rules (the server's tests own
 * those), only that the page walks select -> lobby -> square -> market/stable/inn/gate -> road -> card -> caught -> finished.
 */
import { describe, it, expect, vi, beforeAll } from 'vitest'

const flags = [{ id: 'contarini', family: 'Contarini', city: 'Venice', colours: ['#c00', '#fff'] }, { id: 'doria', family: 'Doria', city: 'Genoa' }]
const board = {
  stops: [
    { i: 0, id: 'tana', land: 'steppe', kind: 'city', name: 'Tana' },
    { i: 1, id: 'q1', land: 'steppe', kind: 'event', name: 'The steppe', card: 'steppe' },
    { i: 2, id: 'village1', land: 'steppe', kind: 'village', name: 'Village' },
  ],
  lands: ['steppe', 'river', 'desert', 'road', 'mountains'],
  prices: { tana: { linen: 3, cloth: 4, furs: 5, provisions: 1, oxcart: 2, horses: 6, camels: null, donkeys: 3 } },
  capacity: { oxcart: 7, horses: 4, camels: 6, donkeys: 5 },
  eats: { steppe: { oxcart: 3, horses: 1, camels: 2, donkeys: 2 } },
  inn: { interpreter: 4, spare_axle: 2 },
  village: { provisions: 2, sell: 3 },
  max_health: 5,
}

const server = {
  version: 1,
  state: null,
  next: [],
  acts: [],
  reset () {
    this.state = { code: 'K7QM', version: 1, phase: 'lobby', turn: 0, teams: [], flags_taken: ['doria'], events: [] }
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
    if (body.flag === 'doria') return no(409, { error: 'flag_taken', message: 'Another team took this flag.' })
    server.state = {
      ...server.state,
      version: server.state.version + 1,
      flags_taken: [...server.state.flags_taken, body.flag],
      teams: [{ flag: body.flag, stop: 0, last_city: 0, status: 'city', silver: 40, health: 5, provisions: 0, transport: 'none', goods: { linen: 0, cloth: 0, furs: 0 }, pace: 'normal', rations: 'full', moved_turn: 0, card: null, load: 0, capacity: 0 }],
    }
    return ok({ flag: body.flag, token: 'tok', state: server.state })
  }
  if (url === '/act') {
    server.acts.push(body)
    const step = server.next.shift()
    if (!step) return no(422, { error: 'not_here', message: 'That is not sold here.' })
    if (step.refuse) return no(422, step.refuse)
    server.bump(step.patch ?? {}, step.team ?? {})
    return ok({ state: server.state, result: step.result ?? {} })
  }
  return no(404, {})
}

const $ = (sel) => document.querySelector(sel)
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
    await screenIs('lobby')
    expect(JSON.parse(localStorage.getItem('caravan:K7QM'))).toEqual({ flag: 'contarini', token: 'tok', epoch: 0 })

    server.bump({ phase: 'playing', turn: 1 })
    await screenIs('square')
    expect([...document.querySelectorAll('[data-hotspot]')].map(n => n.dataset.hotspot)).toEqual(['market', 'stable', 'inn', 'gate'])
    expect($('[data-hud="silver"]').textContent).toBe('40')
    expect($('[data-hud="turn"]').textContent).toBe('1')

    click('[data-hotspot="stable"]')
    await screenIs('stable')
    server.next.push({ team: { transport: 'horses', silver: 34, capacity: 4 } })
    click('[data-transport="horses"]')
    await vi.waitFor(() => expect($('[data-hud="silver"]').textContent).toBe('34'))
    expect($('[data-transport="horses"]').disabled).toBe(true)

    click('[data-action="back"]')
    click('[data-hotspot="market"]')
    await screenIs('market')
    // Provisions come first and can be sold back (D11).
    expect($('[data-screen="market"] [data-sell]').dataset.sell).toBe('provisions')
    server.next.push({ team: {} })
    click('[data-sell="provisions"]')
    await vi.waitFor(() => expect(server.acts.at(-1)).toEqual({ flag: 'contarini', action: 'sell', item: 'provisions' }))
    server.next.push({ team: { goods: { linen: 1, cloth: 0, furs: 0 }, silver: 31, load: 1 } })
    click('[data-buy="linen"]')
    await vi.waitFor(() => expect($('[data-hud="load"]').textContent).toBe('1'))
    server.next.push({ refuse: { error: 'no_silver', message: 'Not enough silver.' } })
    click('[data-buy="furs"]')
    await vi.waitFor(() => expect($('[data-toast]').textContent).toBe('Not enough silver.'))
    // The next tap that works takes the refusal away (D1).
    server.next.push({ team: { goods: { linen: 2, cloth: 0, furs: 0 }, silver: 28, load: 2 } })
    click('[data-buy="linen"]')
    await vi.waitFor(() => expect($('[data-toast]').classList.contains('hidden')).toBe(true))

    click('[data-action="back"]')
    click('[data-hotspot="inn"]')
    await screenIs('inn')
    expect($('[data-hire="interpreter"]')).toBeTruthy()

    click('[data-action="back"]')
    click('[data-hotspot="gate"]')
    await screenIs('gate')
    server.next.push({ team: { pace: 'fast' } })
    click('[data-dial="pace"][data-value="fast"]')
    await vi.waitFor(() => expect($('[data-dial="pace"][data-value="fast"]').className).toContain('btn-primary'))
    server.next.push({ team: { status: 'road' } })
    click('[data-action="leave"]')
    await screenIs('road')

    server.next.push({ team: { stop: 1, moved_turn: 1, provisions: 0, card: { id: 'riders_gift', land: 'steppe', options: ['a', 'b', 'c'] } }, result: { moved_to: 1 } })
    click('[data-action="travel"]')
    await screenIs('card')
    expect(document.querySelectorAll('[data-option]')).toHaveLength(3)
    // The travel tap names the turn it saw (D13).
    expect(server.acts.at(-1)).toEqual({ flag: 'contarini', action: 'travel', turn: 1 })

    server.next.push({ team: { card: null, health: 4 }, result: { roll: 2, changes: { health: -1 } } })
    click('[data-option="c"]')
    await vi.waitFor(() => expect($('[data-action="card-ok"]')).toBeTruthy())
    expect($('[data-roll="2"]')).toBeTruthy()
    expect($('[data-change="health"]').textContent).toBe('-1 heart')
    click('[data-action="card-ok"]')
    await screenIs('road')
    expect($('[data-action="travel"]').disabled).toBe(true)
    expect($('[data-route-strip] [data-flag-token="contarini"]')).toBeTruthy()

    // A toll and a card the caravan's own spare axle cancels (D2).
    server.bump({ turn: 2 })
    await vi.waitFor(() => expect($('[data-action="travel"]').disabled).toBe(false))
    // A stale turn is silent: no toast, the button comes back (D13).
    server.next.push({ refuse: { error: 'stale_turn', message: 'Wait for the next turn.' } })
    click('[data-action="travel"]')
    expect($('[data-action="travel"]').disabled).toBe(true)
    await vi.waitFor(() => expect($('[data-action="travel"]').disabled).toBe(false))
    expect($('[data-toast]').textContent).not.toBe('Wait for the next turn.')
    // The tap's own news and the events it brought share one toast (D2, D12).
    server.next.push({ patch: { events: [{ turn: 2, type: 'family_money', flag: 'contarini', amount: 3 }] }, team: { stop: 2, moved_turn: 2, silver: 30, spare_axle: false }, result: { moved_to: 2, paid: 1, toll: 1, card_result: { id: 'broken_axle', option: null, roll: null, changes: [], cancelled_by: 'spare_axle' } } })
    click('[data-action="travel"]')
    await screenIs('card')
    expect($('[data-screen]').textContent).toContain('Your spare axle fixed it. It is used up now.')
    await vi.waitFor(() => expect($('[data-toast]').textContent).toBe('You paid 1 silver at the bridge. Your family sent 3 silver. Buy animals at the stable.'))
    click('[data-action="card-ok"]')
    await screenIs('road')

    server.bump({ events: [{ turn: 1, type: 'caught', flag: 'contarini' }] }, { status: 'city', stop: 0 })
    await screenIs('caught')
    click('[data-action="caught-ok"]')
    await screenIs('square')

    // What raiders took, with the goods counted in the right form (D15).
    server.bump({ events: [{ turn: 2, type: 'raid', land: 'steppe', results: [{ flag: 'contarini', outcome: 'robbed', to_stop: 0, rolls: [5, 2], lost: { silver: 5, goods: { linen: 1, cloth: 0, furs: 0 } } }] }] })
    await vi.waitFor(() => expect($('[data-toast]').textContent).toBe('Raiders took 5 silver and 1 good.'))

    server.bump({ phase: 'finished' }, { status: 'finished', score: 55 })
    await screenIs('finished')
    expect($('[data-podium]')).toBeTruthy()

    // The teacher moves the team to another tablet: final for this one (D14).
    server.bump({ phase: 'playing', flags_taken: ['doria'] }, { status: 'city', released: true, epoch: 1 })
    await screenIs('select')
    await vi.waitFor(() => expect($('[data-toast]').textContent).toBe('Your teacher moved your team to another tablet.'))
    expect($('[data-moved="contarini"]').textContent).toContain('This team plays on another tablet now.')
    expect($('[data-flag="contarini"]').hasAttribute('data-taken')).toBe(true)
    expect(localStorage.getItem('caravan:K7QM:moved')).toBe('contarini')
    expect(localStorage.getItem('caravan:K7QM')).toBe(null)
    await flush()
  })
})
