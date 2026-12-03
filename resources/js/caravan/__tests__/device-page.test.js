/**
 * The device page booted against an in-memory server that answers per the contract: every screen renders,
 * taps send the right actions, refusals toast the server's message. Not the rules (the server's tests own
 * those), only that the page walks select -> lobby -> square -> market/stable/inn/orders/gate -> road -> card
 * -> caught -> finished, at the team's own pace (round 3: no turns, server prices, news, the leg, orders).
 * Class screen round: the name step after Ready, the name in the lobby and the HUD.
 */
import { describe, it, expect, vi, beforeAll } from 'vitest'

const flags = [{ id: 'contarini', family: 'Contarini', city: 'Venice', colours: ['#c00', '#fff'] }, { id: 'doria', family: 'Doria', city: 'Genoa' }]
const board = {
  stops: [
    { i: 0, id: 'tana', land: 'steppe', kind: 'city', name: 'Tana' },
    { i: 1, id: 'q1', land: 'steppe', kind: 'event', name: 'The steppe', card: 'steppe' },
    { i: 2, id: 'village1', land: 'steppe', kind: 'village', name: 'Village' },
    { i: 3, id: 'astrakhan', land: 'steppe', kind: 'city', name: 'Astrakhan' },
  ],
  lands: ['steppe', 'river', 'desert', 'road', 'mountains'],
  prices: { tana: { linen: 3, cloth: 4, furs: 5, provisions: 1, oxcart: 2, horses: 6, camels: null, donkeys: 3 } },
  capacity: { oxcart: 7, horses: 4, camels: 6, donkeys: 5 },
  eats: { steppe: { oxcart: 3, horses: 1, camels: 2, donkeys: 2 } },
  inn: { interpreter: 4, spare_axle: 2 },
  village: { provisions: 2, sell: 3 },
  max_health: 5,
  orders: [
    { id: 'tana_linen', from: 'tana', to: 'astrakhan', item: 'linen', qty: 3, reward: 30, deposit: 5 },
    { id: 'tana_furs', from: 'tana', to: 'astrakhan', item: 'furs', qty: 2, reward: 18, deposit: 5 },
  ],
}

// The round 3 state a team carries: the server's prices where it stands, the leg ahead, news, orders.
const TANA = { provisions: { buy: 1, sell: 1 }, linen: { buy: 3, sell: 2 }, cloth: { buy: 4, sell: 3 }, furs: { buy: 5, sell: 4 }, oxcart: { buy: 2, sell: 1 }, horses: { buy: 6, sell: 3 }, camels: { buy: null, sell: 2 }, donkeys: { buy: 3, sell: 1 } }
const prices = (here, next = { city: 3, sell: { linen: 6, cloth: 5, furs: 4 } }) => ({ here, next })
const leg = (need) => ({ to: 3, stops: [1, 2, 3], toll: 0, need })

const server = {
  version: 1,
  state: null,
  next: [],
  acts: [],
  joins: [],
  reset () {
    this.state = { code: 'K7QM', version: 1, phase: 'lobby', teams: [], flags_taken: ['doria'], events: [] }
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
      teams: [{ flag: body.flag, name: body.name ?? null, stop: 0, last_city: 0, status: 'city', silver: 40, health: 5, provisions: 0, transport: 'none', goods: { linen: 0, cloth: 0, furs: 0 }, pace: 'normal', rations: 'full', card: null, load: 0, capacity: 0, prices: prices(TANA), leg: leg({ oxcart: 9, horses: 3, camels: 6, donkeys: 6 }), news: null, orders: [] }],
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
    // Ready opens the name step (D61): one field, the family as its placeholder, at most 16 characters.
    await screenIs('name')
    expect(server.joins).toEqual([])
    const field = $('[data-team-name]')
    expect([field.placeholder, field.maxLength, field.autocomplete]).toEqual(['Contarini', 16, 'off'])
    expect($('[data-action="name-go"]').style.height).toBe('44px')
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
    // The lobby shows the name, the family under it.
    expect($('[data-screen="lobby"] h1').textContent).toBe('Wolves')
    expect($('[data-screen="lobby"]').textContent).toContain('Contarini')

    // The game starts with Tana's news: a card under the square's picture, and once as the toast.
    server.bump({ phase: 'playing' }, { news: { id: 'tax', city: 0 } })
    await screenIs('square')
    expect([...document.querySelectorAll('[data-hotspot]')].map(n => n.dataset.hotspot)).toEqual(['market', 'stable', 'inn', 'orders', 'gate'])
    expect($('[data-hud="silver"]').textContent).toBe('40')
    expect($('header').textContent).toContain('Wolves')
    // Own pace: no turn in the HUD.
    expect($('[data-hud="turn"]')).toBe(null)
    expect($('[data-news="tax"]').textContent).toContain('The khan\'s tax collectors are at the gate.')
    await vi.waitFor(() => expect($('[data-toast]').textContent).toBe('The khan\'s tax collectors are at the gate. Leaving costs 1 silver for every good you carry.'))
    // At the bottom of the screen, never over the city's name (D43), and taps go through it.
    expect($('[data-toast]').className).toContain('toast-bottom')
    expect($('[data-toast]').className).toContain('pointer-events-none')

    click('[data-hotspot="stable"]')
    await screenIs('stable')
    // Sick camels or not, the stable reads the server's prices: no camels at Tana.
    expect($('[data-transport="camels"]').disabled).toBe(true)
    server.next.push({ team: { transport: 'horses', silver: 34, capacity: 4 } })
    click('[data-transport="horses"]')
    await vi.waitFor(() => expect($('[data-hud="silver"]').textContent).toBe('34'))
    expect($('[data-transport="horses"]').disabled).toBe(true)

    click('[data-action="back"]')
    click('[data-hotspot="market"]')
    await screenIs('market')
    // Provisions come first and can be sold back (D11).
    expect($('[data-screen="market"] [data-sell]').dataset.sell).toBe('provisions')
    // What linen fetches in the next city, and the gain per unit against buying it here; furs gain nothing, so no number (D51).
    expect($('[data-trade="linen"]').textContent).toBe('In Astrakhan: 6+3 each')
    expect($('[data-trade="furs"]').textContent).toBe('In Astrakhan: 4')
    expect($('[data-screen="market"] .text-error')).toBe(null)
    server.next.push({ team: {} })
    click('[data-sell="provisions"]')
    await vi.waitFor(() => expect(server.acts.at(-1)).toEqual({ flag: 'contarini', action: 'sell', item: 'provisions' }))
    // The class's buying moves the price: an arrow shows it for a while.
    server.next.push({ team: { goods: { linen: 1, cloth: 0, furs: 0 }, silver: 31, load: 1, prices: prices({ ...TANA, linen: { buy: 4, sell: 3 } }) } })
    click('[data-buy="linen"]')
    await vi.waitFor(() => expect($('[data-hud="load"]').textContent).toBe('1'))
    expect([...document.querySelectorAll('[data-price-move]')].map(n => n.dataset.priceMove)).toEqual(['up', 'up'])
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

    // Orders: Tana's two offers; taking one sends its id, and the held order shows as a chip.
    click('[data-action="back"]')
    click('[data-hotspot="orders"]')
    await screenIs('orders')
    expect([...document.querySelectorAll('[data-order-take]')].map(n => n.dataset.orderTake)).toEqual(['tana_linen', 'tana_furs'])
    server.next.push({ team: { silver: 23, orders: [{ id: 'tana_linen', from: 0, to: 3, item: 'linen', qty: 3, reward: 30, deposit: 5 }] } })
    click('[data-order-take="tana_linen"]')
    await vi.waitFor(() => expect($('[data-order-take="tana_linen"]').disabled).toBe(true))
    expect(server.acts.at(-1)).toEqual({ flag: 'contarini', action: 'take_order', order: 'tana_linen' })
    expect($('[data-order-drop="tana_linen"]')).toBeTruthy()
    // Delivering is for the destination (Astrakhan), not here.
    expect($('[data-order-deliver]')).toBe(null)
    click('[data-action="back"]')
    await screenIs('square')
    expect($('[data-order-chip="tana_linen"]').textContent).toBe('3 linen to Astrakhan')

    // The gate: the road to Astrakhan, each animal's provisions for it, yours highlighted, and short.
    click('[data-hotspot="gate"]')
    await screenIs('gate')
    expect($('[data-leg]').textContent).toContain('The road to Astrakhan')
    expect($('[data-leg-need="horses"]').className).toContain('border-primary')
    expect($('[data-leg-short]').textContent).toBe('You carry 0 provisions. With Horses this road needs 3.')
    expect($('[data-leg-short]').className).toContain('text-error')
    expect($('[data-screen="gate"]').textContent).toContain('The khan\'s tax collectors take 2 silver when you leave.')
    // The leg follows the dials: the server recomputes it.
    server.next.push({ team: { pace: 'fast', leg: leg({ oxcart: 6, horses: 3, camels: 3, donkeys: 3 }) } })
    click('[data-dial="pace"][data-value="fast"]')
    await vi.waitFor(() => expect($('[data-dial="pace"][data-value="fast"]').className).toContain('btn-primary'))
    expect($('[data-leg-need="camels"]').textContent).toContain('3')
    // Short of provisions: Leave asks first (D42). Buy provisions goes to the market, sending nothing.
    const acts = server.acts.length
    click('[data-action="leave"]')
    expect($('[data-dialog="leave-short"]').hasAttribute('open')).toBe(true)
    expect($('[data-dialog="leave-short"]').textContent).toContain('Not enough provisions for this road. Leave anyway?')
    click('[data-action="buy-provisions"]')
    await screenIs('market')
    expect(server.acts.length).toBe(acts)
    click('[data-action="back"]')
    click('[data-hotspot="gate"]')
    await screenIs('gate')
    click('[data-action="leave"]')
    server.next.push({ team: { status: 'road', silver: 21, prices: prices(null) }, result: { tax: 2 } })
    click('[data-action="leave-anyway"]')
    await screenIs('road')
    expect(server.acts.at(-1)).toEqual({ flag: 'contarini', action: 'leave' })
    await vi.waitFor(() => expect($('[data-toast]').textContent).toBe('The khan\'s tax collectors took 2 silver.'))
    expect($('[data-order-chip="tana_linen"]')).toBeTruthy()

    // Travel on names the stop it saw: one stop per tap, at the team's own pace.
    server.next.push({ team: { stop: 1, provisions: 0, card: { id: 'riders_gift', land: 'steppe', options: ['a', 'b', 'c'] } }, result: { moved_to: 1 } })
    click('[data-action="travel"]')
    await screenIs('card')
    expect(document.querySelectorAll('[data-option]')).toHaveLength(3)
    expect(server.acts.at(-1)).toEqual({ flag: 'contarini', action: 'travel', from: 0 })

    server.next.push({ team: { card: null, health: 4 }, result: { roll: 2, changes: { health: -1 } } })
    click('[data-option="c"]')
    await vi.waitFor(() => expect($('[data-action="card-ok"]')).toBeTruthy())
    expect($('[data-roll="2"]')).toBeTruthy()
    expect($('[data-change="health"]').textContent).toBe('-1 heart')
    click('[data-action="card-ok"]')
    await screenIs('road')
    // Nobody waits for anybody: Travel on is there at once.
    expect($('[data-action="travel"]').disabled).toBe(false)
    expect($('[data-route-strip] [data-flag-token="contarini"]')).toBeTruthy()

    // A toll and a card the caravan's own spare axle cancels (D2); the tap's own news and the events it
    // brought share one toast (D2, D12).
    server.next.push({ patch: { events: [{ id: 1, type: 'family_money', flag: 'contarini', amount: 3 }] }, team: { stop: 2, silver: 20, spare_axle: false, prices: prices({ provisions: { buy: 2, sell: null }, linen: { buy: null, sell: 3 }, cloth: { buy: null, sell: 3 }, furs: { buy: null, sell: 3 } }) }, result: { moved_to: 2, paid: 1, toll: 1, card_result: { id: 'broken_axle', option: null, roll: null, changes: [], cancelled_by: 'spare_axle' } } })
    click('[data-action="travel"]')
    await screenIs('card')
    expect($('[data-screen]').textContent).toContain('Your spare axle fixed it. It is used up now.')
    await vi.waitFor(() => expect($('[data-toast]').textContent).toBe('You paid 1 silver at the bridge. Your family sent 3 silver. Buy animals at the stable.'))
    click('[data-action="card-ok"]')
    await screenIs('road')
    expect(server.acts.at(-1)).toEqual({ flag: 'contarini', action: 'travel', from: 1 })
    // The village stall reads the server's prices too.
    expect($('[data-screen="road"] [data-buy="provisions"]').parentElement.textContent).toContain('2')

    // A move that already happened (another tap got there first) is silent, and Travel on stays off until
    // a newer state shows the move.
    server.next.push({ refuse: { error: 'stale_move', message: 'That move already happened.' } })
    click('[data-action="travel"]')
    expect($('[data-action="travel"]').disabled).toBe(true)
    await flush()
    expect($('[data-action="travel"]').disabled).toBe(true)
    expect($('[data-toast]').textContent).not.toBe('That move already happened.')
    server.bump({}, { provisions: 4 })
    await vi.waitFor(() => expect($('[data-action="travel"]').disabled).toBe(false))

    // Arriving in Astrakhan: the order delivered, the city reached and its news, in one toast.
    server.next.push({ team: { stop: 3, status: 'city', silver: 55, goods: { linen: 0, cloth: 0, furs: 0 }, load: 0, orders: [], news: { id: 'drought', city: 3 } }, result: { moved_to: 3, arrived: 'astrakhan', delivered: [{ order: 'tana_linen', reward: 30 }] } })
    click('[data-action="travel"]')
    await screenIs('square')
    await vi.waitFor(() => expect($('[data-toast]').textContent).toBe('You reached Astrakhan. Order delivered: 30 silver. Dry wells on the road ahead. Each stop to the next city costs 1 more provision.'))
    expect($('[data-news="drought"]')).toBeTruthy()
    expect($('[data-order-chip]')).toBe(null)

    server.bump({ events: [{ id: 2, type: 'caught', flag: 'contarini' }] }, { status: 'city', stop: 0 })
    await screenIs('caught')
    click('[data-action="caught-ok"]')
    await screenIs('square')

    // What raiders took, with the goods counted in the right form (D15).
    server.bump({ events: [{ id: 3, type: 'raid', land: 'steppe', results: [{ flag: 'contarini', outcome: 'robbed', to_stop: 0, rolls: [5, 2], lost: { silver: 5, goods: { linen: 1, cloth: 0, furs: 0 } } }] }] })
    await vi.waitFor(() => expect($('[data-toast]').textContent).toBe('Raiders took 5 silver and 1 good.'))
    // The family's silver says what it is for (D52): provisions here, animals when `for` is missing (above).
    server.bump({ events: [{ id: 4, type: 'family_money', flag: 'contarini', amount: 5, for: 'provisions' }] })
    await vi.waitFor(() => expect($('[data-toast]').textContent).toBe('Your family sent 5 silver. Buy provisions for the road.'))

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
