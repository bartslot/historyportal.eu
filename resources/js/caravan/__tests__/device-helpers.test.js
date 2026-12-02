import { describe, it, expect, vi, afterEach } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import {
  signed, flagInfo, swatchBackground, sellPrice, animalSellPrice, stopCost, leaveHealthCost, leaveBlocker,
  travelBlocker, hudValues, changedKeys, changeList, rankTeams, rankOf, teamsByStop, freshEvents, eventKey, pricesAt,
} from '../shared/format.js'
import { CARDS, cardText } from '../shared/cards.js'
import { CaravanClient, CaravanError, stateUrl, isNewer } from '../shared/api.js'
import { screenFor, baseKey } from '../device/route.js'

afterEach(() => vi.useRealTimers())

const board = {
  stops: [
    { i: 0, id: 'tana', land: 'steppe', kind: 'city', name: 'Tana' },
    { i: 1, id: 'q1', land: 'steppe', kind: 'event', name: 'Steppe', card: 'steppe' },
    { i: 2, id: 'astrakhan', land: 'mountains', kind: 'city', name: 'Astrakhan' },
  ],
  prices: { tana: { linen: 3, provisions: 1, horses: 6, camels: null } },
  eats: { steppe: { oxcart: 3, horses: 1, camels: 2, donkeys: 2 }, mountains: { oxcart: null, horses: 2, camels: 3, donkeys: 1 } },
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

  it('prices: sell one under, never under 1, Urgench one up; animals half', () => {
    expect(sellPrice(5, 'tana')).toBe(4)
    expect(sellPrice(1, 'tana')).toBe(1)
    expect(sellPrice(8, 'urgench')).toBe(8)
    expect(sellPrice(null, 'tana')).toBe(null)
    expect(animalSellPrice(7)).toBe(3)
    expect(pricesAt(board, 0).linen).toBe(3)
    expect(pricesAt(board, 1)).toEqual({})
  })

  it('costs the next stop with the dials, and knows where an ox-cart cannot go', () => {
    const team = { transport: 'oxcart', pace: 'normal', rations: 'full' }
    expect(stopCost(board, team, 1)).toBe(3)
    expect(stopCost(board, { ...team, rations: 'half' }, 1)).toBe(2)
    expect(stopCost(board, { ...team, pace: 'fast' }, 1)).toBe(2)
    expect(stopCost(board, { ...team, pace: 'fast', rations: 'half', transport: 'horses' }, 1)).toBe(0)
    expect(stopCost(board, { ...team, pace: 'fast', rations: 'half', transport: 'camels' }, 1)).toBe(1)
    expect(stopCost(board, team, 2)).toBe(null)
    expect(stopCost(board, { transport: 'none' }, 1)).toBe(null)
    expect(leaveHealthCost({ pace: 'fast', rations: 'half' })).toBe(2)
    expect(leaveHealthCost({ pace: 'normal', rations: 'full' })).toBe(0)
  })

  it('says why Leave and Travel on are greyed, in the server\'s words', () => {
    expect(leaveBlocker({ transport: 'none' }, 'playing')).toBe('Buy animals at the stable first.')
    expect(leaveBlocker({ transport: 'horses', load: 5, capacity: 4 }, 'playing')).toBe('Your animals cannot carry more.')
    expect(leaveBlocker({ transport: 'horses', load: 4, capacity: 4 }, 'playing')).toBe(null)
    expect(leaveBlocker({ transport: 'horses' }, 'lobby')).toBe('The game has not started yet.')
    expect(travelBlocker({ moved_turn: 3 }, { phase: 'playing', turn: 3 })).toBe('Wait for the next turn.')
    expect(travelBlocker({ moved_turn: 2 }, { phase: 'playing', turn: 3 })).toBe(null)
    expect(travelBlocker({ moved_turn: 2, card: { id: 'volga' } }, { phase: 'playing', turn: 3 })).toBe('Choose what to do first.')
  })

  it('finds the HUD numbers that changed', () => {
    const a = hudValues({ silver: 40, health: 5, provisions: 0, load: 0, capacity: 4 }, { turn: 1 })
    const b = { ...a, silver: 37, turn: 2 }
    expect(changedKeys(null, a)).toEqual([])
    expect(changedKeys(a, b)).toEqual(['silver', 'turn'])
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
  })

  it('does not rebuild a screen for a team\'s seen_at', () => {
    const ctx = { team: { flag: 'a', silver: 3, seen_at: 1 }, state: { phase: 'playing', turn: 2 }, view: 'square' }
    expect(baseKey(ctx)).toBe(baseKey({ ...ctx, team: { ...ctx.team, seen_at: 99 } }))
    expect(baseKey(ctx)).not.toBe(baseKey({ ...ctx, team: { ...ctx.team, silver: 4 } }))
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
