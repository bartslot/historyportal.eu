import { describe, it, expect, vi, afterEach } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import {
  signed, flagInfo, swatchBackground, leaveHealthCost, leaveBlocker, travelBlocker, hudValues, changedKeys, changeList,
  rankTeams, rankOf, places, teamsByStop, freshEvents, eventKey, takenFlags, raidLoss, namedAfterLand,
  priceHere, priceMoves, tradeAhead, legNeed, nextCity, cityIndex, cityOffers, heldOrders, orderById,
} from '../shared/format.js'
import { CARDS, cardText } from '../shared/cards.js'
import { NEWS, newsText } from '../shared/news.js'
import { lostOnLeaveLines, lostText, orderChips, orderText } from '../device/orders.js'
import { legLine } from '../device/leg.js'
import { CaravanClient, CaravanError, stateUrl, isNewer, refusalText } from '../shared/api.js'
import { screenFor, baseKey, priceKey, myTeam } from '../device/route.js'

afterEach(() => vi.useRealTimers())

const board = {
  stops: [
    { i: 0, id: 'tana', land: 'steppe', kind: 'city', name: 'Tana' },
    { i: 1, id: 'q1', land: 'steppe', kind: 'event', name: 'Steppe', card: 'steppe' },
    { i: 2, id: 'astrakhan', land: 'mountains', kind: 'city', name: 'Astrakhan' },
    { i: 3, id: 'saray', land: 'river', kind: 'city', name: 'Saray' },
  ],
  orders: [
    { id: 'tana_linen', from: 'tana', to: 'saray', item: 'linen', qty: 3, reward: 30 },
    { id: 'tana_furs', from: 0, to: 2, item: 'furs', qty: 2, reward: 18 },
    { id: 'astrakhan_cloth', from: 'astrakhan', to: 'saray', item: 'cloth', qty: 2, reward: 16 },
  ],
}

describe('format', () => {
  it('signs numbers', () => {
    expect([signed(3), signed(-2), signed(0)]).toEqual(['+3', '-2', '0'])
  })

  it('reads a family from flags.json with fallbacks', () => {
    const flags = [{ id: 'contarini', family: 'Contarini', city: 'Venice', colours: ['#123456', 'nope', '#fff'] }]
    expect(flagInfo(flags, 'contarini')).toEqual({ id: 'contarini', family: 'Contarini', city: 'Venice', colours: ['#123456', '#fff'] })
    expect(flagInfo(null, 'x')).toEqual({ id: 'x', family: 'x', city: '', colours: [] })
    expect(flagInfo([{ id: 'y', family: 'Y', colors: ['#000'] }], 'y').colours).toEqual(['#000'])
  })

  it('stripes a swatch, or greys it without colours', () => {
    expect(swatchBackground([])).toBe('#64748b')
    expect(swatchBackground(['#111'])).toBe('#111')
    expect(swatchBackground(['#111', '#222'])).toBe('linear-gradient(180deg, #111 0% 50%, #222 50% 100%)')
  })

  it('reads prices from the server, never the config, and spots the ones that moved', () => {
    const team = { prices: { here: { linen: { buy: 4, sell: 3 }, furs: { buy: 9, sell: 8 }, camels: { buy: null, sell: 2 } }, next: { city: 3, sell: { linen: 7, cloth: 5, furs: 9 } } } }
    expect(priceHere(team, 'linen')).toEqual({ buy: 4, sell: 3 })
    // Sick camels: not sold here, still bought from you.
    expect(priceHere(team, 'camels')).toEqual({ buy: null, sell: 2 })
    expect(priceHere({}, 'linen')).toEqual({ buy: null, sell: null })
    const prev = { linen: { buy: 3, sell: 2 }, cloth: { buy: 5, sell: 4 }, furs: { buy: 6, sell: null } }
    const next = { linen: { buy: 4, sell: 3 }, cloth: { buy: 5, sell: 3 }, furs: { buy: 6, sell: 5 } }
    expect(priceMoves(prev, next)).toEqual({ linen: { buy: 'up', sell: 'up' }, cloth: { sell: 'down' } })
    expect(priceMoves(null, next)).toEqual({})
    // What it fetches in the next city (D51), and the gain per unit only when it beats buying here: never a loss.
    expect(tradeAhead(team, 'linen')).toEqual({ city: 3, price: 7, gain: 3 })
    expect(tradeAhead(team, 'cloth')).toEqual({ city: 3, price: 5, gain: null })
    expect(tradeAhead(team, 'furs')).toEqual({ city: 3, price: 9, gain: null })
    expect(tradeAhead({ prices: { here: {}, next: null } }, 'linen')).toBe(null)
  })

  it('weighs the leg ahead against the provisions carried', () => {
    const leg = { to: 2, stops: [1, 2], toll: 0, need: { oxcart: null, horses: 6, camels: 4, donkeys: 3 } }
    expect(legNeed({ transport: 'horses', provisions: 4, leg })).toEqual({ kind: 'horses', have: 4, need: 6, short: true })
    expect(legNeed({ transport: 'camels', provisions: 4, leg })).toEqual({ kind: 'camels', have: 4, need: 4, short: false })
    // An ox-cart cannot climb into the mountains: short whatever it carries.
    expect(legNeed({ transport: 'oxcart', provisions: 99, leg })).toEqual({ kind: 'oxcart', have: 99, need: null, short: true })
    expect(legNeed({ transport: 'none', provisions: 4, leg })).toBe(null)
    expect(legNeed({ transport: 'horses', provisions: 4, leg: null })).toBe(null)
    expect(leaveHealthCost({ pace: 'fast', rations: 'half' })).toBe(2)
    expect(leaveHealthCost({ pace: 'normal', rations: 'full' })).toBe(0)
  })

  it('finds cities, offers and held orders by index or id', () => {
    expect(nextCity(board, 0)).toBe(2)
    expect(nextCity(board, 3)).toBe(-1)
    expect([cityIndex(board, 'saray'), cityIndex(board, 2), cityIndex(board, 'nowhere')]).toEqual([3, 2, -1])
    expect(cityOffers(board, 0).map(o => o.id)).toEqual(['tana_linen', 'tana_furs'])
    expect(orderById(board, 'astrakhan_cloth').qty).toBe(2)
    expect(orderById(board, { id: 'x', qty: 1 })).toEqual({ id: 'x', qty: 1 })
    const team = { status: 'city', stop: 3, goods: { linen: 2 }, orders: [{ id: 'tana_linen', from: 0, to: 3, item: 'linen', qty: 3, reward: 30, deposit: 5 }, { id: 'tana_furs', from: 0, to: 'astrakhan', item: 'furs', qty: 2, reward: 18 }] }
    expect(heldOrders(team, board)).toEqual([
      { id: 'tana_linen', item: 'linen', qty: 3, reward: 30, deposit: 5, to: 3, have: 2, here: true },
      { id: 'tana_furs', item: 'furs', qty: 2, reward: 18, deposit: 5, to: 2, have: 0, here: false },
    ])
    expect(heldOrders({ ...team, status: 'road' }, board)[0].here).toBe(false)
    expect(heldOrders({}, board)).toEqual([])
  })

  it('says why Leave and Travel on are greyed, in the server\'s words', () => {
    expect(leaveBlocker({ transport: 'none' }, 'playing')).toBe('Buy animals at the stable first.')
    expect(leaveBlocker({ transport: 'horses', load: 5, capacity: 4 }, 'playing')).toBe('Your animals cannot carry more.')
    expect(leaveBlocker({ transport: 'horses', load: 4, capacity: 4 }, 'playing')).toBe(null)
    expect(leaveBlocker({ transport: 'horses' }, 'lobby')).toBe('The game has not started yet.')
    // Fix round 1 (D3): the hearts the dials cost may not reach the caravan's health.
    const tired = { transport: 'horses', load: 0, capacity: 4, pace: 'fast', rations: 'half' }
    expect(leaveBlocker({ ...tired, health: 2 }, 'playing')).toBe('Your caravan is too tired for that. Choose a normal pace and full rations.')
    expect(leaveBlocker({ ...tired, health: 3 }, 'playing')).toBe(null)
    expect(leaveBlocker({ ...tired, pace: 'normal', rations: 'full', health: 1 }, 'playing')).toBe(null)
    // Own pace: no turn to wait for.
    expect(travelBlocker({}, { phase: 'playing' })).toBe(null)
    expect(travelBlocker({ card: { id: 'volga' } }, { phase: 'playing' })).toBe('Choose what to do first.')
    expect(travelBlocker({}, { phase: 'lobby' })).toBe('The game has not started yet.')
  })

  it('finds the HUD numbers that changed', () => {
    const a = hudValues({ silver: 40, health: 5, provisions: 0, load: 0, capacity: 4 })
    const b = { ...a, silver: 37, load: 1 }
    expect(Object.keys(a)).not.toContain('turn')
    expect(changedKeys(null, a)).toEqual([])
    expect(changedKeys(a, b)).toEqual(['silver', 'load'])
  })

  it('flattens a result\'s changes into chips, dropping zeros', () => {
    expect(changeList({ silver: -3, health: 0, goods: { furs: -1, linen: 0 } })).toEqual([{ key: 'silver', amount: -3 }, { key: 'furs', amount: -1 }])
    expect(changeList(null)).toEqual([])
  })

  it('ranks by score (silver before the end), ties by health', () => {
    const teams = [{ flag: 'a', score: 50, health: 2 }, { flag: 'b', score: 50, health: 4 }, { flag: 'c', score: null, silver: 70, health: 1 }]
    expect(rankTeams(teams).map(x => x.flag)).toEqual(['c', 'b', 'a'])
    expect(rankOf(teams, 'a')).toBe(3)
    expect(rankOf(teams, 'zz')).toBe(null)
  })

  it('gives teams equal on score and health the same place, like the class board', () => {
    const teams = [{ flag: 'a', score: 30, health: 5 }, { flag: 'b', score: 30, health: 5 }, { flag: 'c', score: 30, health: 2 }]
    expect(['a', 'b', 'c'].map(f => rankOf(teams, f))).toEqual([1, 1, 3])
  })

  it('ranks the server\'s way (S4): home teams by score and health, then the rest by stop, silver, health', () => {
    const teams = [
      { flag: 'road-far', status: 'road', stop: 9, silver: 5, health: 5 },
      { flag: 'home-low', status: 'finished', stop: 12, score: 40, health: 5 },
      { flag: 'road-rich', status: 'road', stop: 4, silver: 90, health: 5 },
      { flag: 'home-high', status: 'finished', stop: 12, score: 80, health: 1 },
      { flag: 'road-rich-tired', status: 'city', stop: 4, silver: 90, health: 2 },
      { flag: 'road-far-twin', status: 'road', stop: 9, silver: 5, health: 5 },
    ]
    expect(rankTeams(teams).map(x => x.flag)).toEqual(['home-high', 'home-low', 'road-far', 'road-far-twin', 'road-rich', 'road-rich-tired'])
    expect(places(teams).map(p => p.place)).toEqual([1, 2, 3, 3, 5, 6])
    // After the teacher's End, a team still on the road is ranked by its score in place of its silver.
    expect(rankTeams([{ flag: 'x', stop: 3, silver: 99, score: 10 }, { flag: 'y', stop: 3, silver: 1, score: 20 }]).map(x => x.flag)).toEqual(['y', 'x'])
  })

  it('frees a released flag, reads what raiders took, and spots a stop named after its land', () => {
    expect([...takenFlags({ flags_taken: ['a'], teams: [{ flag: 'a' }, { flag: 'b' }] })]).toEqual(['a'])
    expect([...takenFlags({ teams: [{ flag: 'a' }, { flag: 'b', released: true }] })]).toEqual(['a'])
    expect(raidLoss({ silver: 12, goods: { linen: 1, cloth: 0, furs: 2 } })).toEqual({ silver: 12, goods: 3 })
    expect(raidLoss({ silver: 0, goods: {} })).toEqual({ silver: 0, goods: 0 })
    expect(raidLoss(undefined)).toBe(null)
    expect(namedAfterLand({ name: 'Steppe', land: 'steppe' })).toBe(true)
    expect(namedAfterLand({ name: 'Woestijn', land: 'desert' }, 'Woestijn')).toBe(true)
    expect(namedAfterLand({ name: 'Ural bridge', land: 'desert' }, 'Woestijn')).toBe(false)
    expect(namedAfterLand({ name: '', land: 'steppe' }, '')).toBe(false)
  })

  it('groups teams by stop for the route strip', () => {
    expect(teamsByStop([{ flag: 'a', stop: 1 }, { flag: 'b', stop: 1 }, { flag: 'c', stop: 9 }], 3)).toEqual([[], ['a', 'b'], []])
  })

  it('reports each event once', () => {
    const e1 = { turn: 1, type: 'turn' }
    const e2 = { turn: 2, type: 'raid', land: 'desert' }
    const first = freshEvents([e1], new Set())
    expect(first.fresh).toEqual([e1])
    const second = freshEvents([e1, e2], first.seen)
    expect(second.fresh).toEqual([e2])
    expect(second.seen.has(eventKey(e2))).toBe(true)
    expect(first.seen.has(eventKey(e2))).toBe(false)
  })

  it('tells events apart by id (round 3), even two alike, and falls back without one', () => {
    const a = { id: 7, type: 'raid', land: 'desert' }
    const b = { id: 8, type: 'raid', land: 'desert' }
    expect(eventKey(a)).toBe('id:7')
    expect(eventKey({ id: 0, type: 'caught' })).toBe('id:0')
    expect(eventKey({ turn: 2, type: 'raid', land: 'desert' })).toBe('2|raid|desert||')
    const first = freshEvents([a], new Set())
    expect(freshEvents([a, b], first.seen).fresh).toEqual([b])
  })
})

describe('cards', () => {
  it('has words for every card in the spec, three options each, no em dash', () => {
    const ids = ['broken_axle', 'riders_gift', 'lame_animal', 'volga', 'saray_toll', 'sandstorm', 'dry_well', 'lost_track', 'snow_pass', 'rock_slide', 'herders_apples']
    expect(Object.keys(CARDS).sort()).toEqual([...ids].sort())
    for (const id of ids) {
      expect(Object.keys(CARDS[id].options)).toEqual(['a', 'b', 'c'])
      expect(JSON.stringify(CARDS[id])).not.toMatch(/—/)
    }
    expect(cardText('unknown').options.a).toBe('Option A')
  })
})

describe('news and orders', () => {
  it('words every news in the spec, no em dash, with :item and :city filled', () => {
    expect(Object.keys(NEWS).sort()).toEqual(['camel_sickness', 'demand', 'drought', 'glut', 'green_grass', 'horse_fair', 'tax'])
    for (const words of Object.values(NEWS)) expect(JSON.stringify(words)).not.toMatch(/—/)
    expect(newsText({ id: 'glut', city: 0, item: 'linen' }, board)).toEqual({ title: 'Too much linen in town.', effect: 'Linen costs 2 less here.' })
    // A demand pays in the next city after the one the news came from.
    expect(newsText({ id: 'demand', city: 0, item: 'furs' }, board)).toEqual({ title: 'Merchants in Astrakhan want furs.', effect: 'In Astrakhan they pay 3 more for furs.' })
    expect(newsText({ id: 'unknown', city: 0 }, board)).toBe(null)
    expect(newsText(null, board)).toBe(null)
  })

  it('shows held orders as chips and words a lost one', () => {
    const team = { status: 'city', stop: 3, goods: {}, orders: [{ id: 'tana_linen', to: 3, item: 'linen', qty: 3, reward: 30 }, { id: 'tana_furs', to: 2, item: 'furs', qty: 2, reward: 18 }] }
    const chips = orderChips({ team, board })
    expect([...chips.querySelectorAll('[data-order-chip]')].map(c => [c.dataset.orderChip, c.textContent])).toEqual([['tana_linen', '3 linen to Saray'], ['tana_furs', '2 furs to Astrakhan']])
    expect(orderChips({ team: { orders: [] }, board })).toBe(null)
    expect(orderText(board, board.orders[2])).toBe('2 cloth to Saray')
    expect(lostText(board, 'tana_furs')).toBe('Your order for 2 furs is lost.')
    expect(lostText(board, 'nope')).toBe(null)
    // The gate warns only for the order whose destination is this city.
    expect(lostOnLeaveLines({ team, board }).map(p => [p.dataset.orderWarn, p.textContent])).toEqual([['tana_linen', 'Leaving now loses your order for 3 linen.']])
  })

  it('spells out the leg against the provisions, in the error colour when short', () => {
    const leg = { to: 2, stops: [1, 2], toll: 0, need: { oxcart: null, horses: 6, camels: 4, donkeys: 3 } }
    const short = legLine({ transport: 'horses', provisions: 4, leg })
    expect(short.textContent).toBe('You carry 4 provisions. With Horses this road needs 6.')
    expect(short.className).toContain('text-error')
    expect(legLine({ transport: 'donkeys', provisions: 4, leg }).className).not.toContain('text-error')
    expect(legLine({ transport: 'oxcart', provisions: 4, leg }).textContent).toBe('An ox-cart cannot climb into the mountains.')
    expect(legLine({ transport: 'none', leg })).toBe(null)
  })
})

describe('api', () => {
  it('builds the poll URL with the version and the team', () => {
    expect(stateUrl('/caravan/K7QM/state', null, null)).toBe('/caravan/K7QM/state')
    expect(stateUrl('/caravan/K7QM/state', 42, 'contarini')).toBe('/caravan/K7QM/state?since=42&flag=contarini')
  })

  it('takes only newer states', () => {
    expect(isNewer({ version: 2 }, null)).toBe(true)
    expect(isNewer({ version: 2 }, { version: 2 })).toBe(false)
    expect(isNewer({ version: 3 }, { version: 2 })).toBe(true)
    expect(isNewer(null, { version: 2 })).toBe(false)
  })

  const reply = (status, body) => Promise.resolve({ status, ok: status >= 200 && status < 300, json: () => Promise.resolve(body) })
  const doc = () => ({ visibilityState: 'visible', addEventListener: vi.fn(), removeEventListener: vi.fn(), querySelector: () => null })

  it('polls with since=version, ignores {unchanged}, and stops on 410', async () => {
    vi.useFakeTimers()
    const answers = [reply(200, { state: { version: 5 } }), reply(200, { unchanged: true }), reply(410, {})]
    const fetchFn = vi.fn(() => answers.shift())
    const onState = vi.fn()
    const onGone = vi.fn()
    const c = new CaravanClient({ urls: { state: '/s' }, pollMs: 1000, fetchFn, doc: doc(), onState, onGone })
    c.start()
    await vi.advanceTimersByTimeAsync(0)
    expect(fetchFn.mock.calls[0][0]).toBe('/s')
    expect(onState).toHaveBeenCalledWith({ version: 5 })
    await vi.advanceTimersByTimeAsync(1000)
    expect(fetchFn.mock.calls[1][0]).toBe('/s?since=5')
    expect(onState).toHaveBeenCalledTimes(1)
    await vi.advanceTimersByTimeAsync(1000)
    expect(onGone).toHaveBeenCalledWith(410)
    await vi.advanceTimersByTimeAsync(5000)
    expect(fetchFn).toHaveBeenCalledTimes(3)
  })

  it('backs off after errors and does not poll while the tab is hidden', async () => {
    vi.useFakeTimers()
    const fetchFn = vi.fn(() => Promise.reject(new Error('offline')))
    const d = doc()
    const c = new CaravanClient({ urls: { state: '/s' }, pollMs: 1000, fetchFn, doc: d })
    c.start()
    await vi.advanceTimersByTimeAsync(0)
    await vi.advanceTimersByTimeAsync(1000)
    expect(fetchFn).toHaveBeenCalledTimes(1)
    d.visibilityState = 'hidden'
    await vi.advanceTimersByTimeAsync(20000)
    expect(fetchFn).toHaveBeenCalledTimes(1)
    c.stop()
  })

  it('counts failed polls in a row for the reconnecting sign, and clears the count on a good one', async () => {
    vi.useFakeTimers()
    const answers = [() => Promise.reject(new Error('offline')), () => reply(500, {}), () => reply(200, { state: { version: 2 } })]
    const fetchFn = vi.fn(() => (answers.shift() ?? (() => reply(200, { unchanged: true })))())
    const onHealth = vi.fn()
    const c = new CaravanClient({ urls: { state: '/s' }, pollMs: 1000, fetchFn, doc: doc(), onHealth })
    c.start()
    await vi.advanceTimersByTimeAsync(0)
    await vi.advanceTimersByTimeAsync(10000)
    expect(onHealth.mock.calls.slice(0, 3).map(([n]) => n)).toEqual([1, 2, 0])
    c.stop()
  })

  it('keeps showing a game the teacher ended (410 finished) but gives up on a gone one', async () => {
    const onGone = vi.fn()
    const fetchFn = vi.fn()
      .mockReturnValueOnce(reply(410, { error: 'finished', message: 'This game has ended.' }))
      .mockReturnValueOnce(reply(410, {}))
    const c = new CaravanClient({ urls: { act: '/act' }, fetchFn, doc: doc(), onGone })
    c.setTeam('a', 't')
    const ended = await c.act('travel').catch(e => e)
    expect([ended.status, ended.code]).toEqual([410, 'finished'])
    expect(onGone).not.toHaveBeenCalled()
    await c.act('travel').catch(e => e)
    expect(onGone).toHaveBeenCalledWith(410)
  })

  it('words a refusal for the class: the server\'s own message, too many taps, or no connection', () => {
    expect(refusalText(new CaravanError(422, 'too_tired', 'Your caravan is too tired for that. Choose a normal pace and full rations.'))).toBe('Your caravan is too tired for that. Choose a normal pace and full rations.')
    expect(refusalText(new CaravanError(409, 'game_full', 'The game is full.'))).toBe('The game is full.')
    expect(refusalText(new CaravanError(429))).toBe('Too many taps at once. Wait a moment.')
    expect(refusalText(new CaravanError(500))).toBe('That did not work. Try again.')
    expect(refusalText(new TypeError('Failed to fetch'))).toBe('No connection. Try again.')
  })

  it('sends acts with the team token and turns a refusal into a CaravanError', async () => {
    const fetchFn = vi.fn()
      .mockReturnValueOnce(reply(200, { state: { version: 9 }, result: { roll: 4 } }))
      .mockReturnValueOnce(reply(422, { error: 'no_silver', message: 'Not enough silver.' }))
    const onState = vi.fn()
    const c = new CaravanClient({ urls: { act: '/act' }, fetchFn, doc: doc(), onState })
    c.setTeam('contarini', 'tok')
    const ok = await c.act('buy', { item: 'linen' })
    expect(ok.result.roll).toBe(4)
    expect(onState).toHaveBeenCalledWith({ version: 9 })
    const [url, init] = fetchFn.mock.calls[0]
    expect(url).toBe('/act')
    expect(init.headers['X-Caravan-Token']).toBe('tok')
    expect(JSON.parse(init.body)).toEqual({ flag: 'contarini', action: 'buy', item: 'linen' })
    const err = await c.act('buy', { item: 'furs' }).catch(e => e)
    expect(err).toBeInstanceOf(CaravanError)
    expect([err.status, err.code, err.message]).toEqual([422, 'no_silver', 'Not enough silver.'])
  })
})

describe('device screens', () => {
  const me = { flag: 'a', token: 't' }
  const state = (team, phase = 'playing') => ({ phase, turn: 2, teams: team ? [{ flag: 'a', ...team }] : [] })

  it('routes the device to the right screen', () => {
    expect(screenFor({ state: null })).toBe('loading')
    expect(screenFor({ state: state(null), me })).toBe('select')
    // After Ready the team names itself before it exists (D61); once it does, naming is over.
    expect(screenFor({ state: state(null), me, naming: true })).toBe('name')
    expect(screenFor({ state: state({ status: 'city' }, 'lobby'), me, naming: true })).toBe('lobby')
    expect(screenFor({ state: state({ status: 'city' }, 'lobby'), me })).toBe('lobby')
    expect(screenFor({ state: state({ status: 'road', card: { id: 'volga' } }), me })).toBe('card')
    expect(screenFor({ state: state({ status: 'road' }), me, result: { id: 'volga' } })).toBe('card')
    expect(screenFor({ state: state({ status: 'city' }), me, caught: true })).toBe('caught')
    expect(screenFor({ state: state({ status: 'finished' }), me })).toBe('finished')
    expect(screenFor({ state: state({ status: 'road' }), me })).toBe('road')
    expect(screenFor({ state: state({ status: 'city', stop: 0 }), board, me, view: 'market' })).toBe('market')
    expect(screenFor({ state: state({ status: 'city', stop: 2 }), board, me, view: 'inn' })).toBe('square')
    expect(screenFor({ state: state({ status: 'city', stop: 0 }), board, me, view: 'inn' })).toBe('inn')
    expect(screenFor({ state: state({ status: 'city' }), me, gone: true })).toBe('gone')
    // The end wins over a catch or a card still open (fix round 1, D1).
    expect(screenFor({ state: state({ status: 'city' }, 'finished'), me, caught: true })).toBe('finished')
    expect(screenFor({ state: state({ status: 'road', card: { id: 'volga' } }, 'finished'), me })).toBe('finished')
    // A team the teacher released belongs to no tablet: this one picks a flag again.
    expect(myTeam(state({ status: 'city', released: true }), me)).toBe(null)
    expect(screenFor({ state: state({ status: 'city', released: true }), me })).toBe('select')
  })

  it('does not rebuild a screen for a team\'s seen_at', () => {
    const ctx = { team: { flag: 'a', silver: 3, seen_at: 1 }, state: { phase: 'playing', turn: 2 }, view: 'square' }
    expect(baseKey(ctx)).toBe(baseKey({ ...ctx, team: { ...ctx.team, seen_at: 99 } }))
    expect(baseKey(ctx)).not.toBe(baseKey({ ...ctx, team: { ...ctx.team, silver: 4 } }))
  })

  it('rebuilds only the market and the stable when the class moves a price', () => {
    const ctx = { team: { flag: 'a', prices: { here: { linen: { buy: 3, sell: 2 } } } }, state: { phase: 'playing' }, view: 'market' }
    const moved = { ...ctx, team: { ...ctx.team, prices: { here: { linen: { buy: 4, sell: 3 } } } } }
    expect(baseKey(moved)).toBe(baseKey(ctx))
    expect(priceKey(moved)).not.toBe(priceKey(ctx))
    expect(priceKey({ ...ctx, moves: { linen: { buy: 'up' } } })).not.toBe(priceKey(ctx))
  })

  it('keeps em dashes and emoji out of every device and shared file', () => {
    // Paths from the repo root (vitest's cwd): jsdom's import.meta.url is not a file URL.
    const dirs = ['resources/js/caravan/device/', 'resources/js/caravan/shared/']
    const files = [...dirs.flatMap(d => readdirSync(d).map(f => d + f)), 'resources/js/caravan-device.js']
    for (const f of files) {
      const src = readFileSync(f, 'utf8')
      expect(src, f).not.toMatch(/—/)
      expect(src, f).not.toMatch(/\p{Extended_Pictographic}/u)
    }
  })
})
