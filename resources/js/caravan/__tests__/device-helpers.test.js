import { describe, it, expect, vi, afterEach } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import {
  ANIMALS, flagInfo, swatchBackground, cityOf, roadLabel, roadsFrom, travelOptions, laidBy, clockOffset, secondsLeft,
  sealCount, places, rankOf, takenFlags,
} from '../shared/format.js'
import { CaravanClient, CaravanError, stateUrl, isNewer, refusalText } from '../shared/api.js'
import { screenFor, myTeam } from '../device/route.js'
import { lay } from '../device/lay.js'
import { travel } from '../device/travel.js'
import { hudKey } from '../device/hud.js'

afterEach(() => vi.useRealTimers())

const board = {
  cities: [
    { id: 'tana', name: 'Tana' },
    { id: 'saray', name: 'Saray' },
    { id: 'astrakhan', name: 'Astrakhan' },
    { id: 'urgench', name: 'Urgench' },
  ],
  roads: [
    { id: 'tana-saray', a: 'tana', b: 'saray' },
    { id: 'tana-astrakhan', a: 'tana', b: 'astrakhan' },
    { id: 'astrakhan-saray', a: 'astrakhan', b: 'saray' },
    { id: 'saray-urgench', a: 'saray', b: 'urgench' },
  ],
  animals: ['camels', 'horses', 'donkeys'],
  rounds: 3,
}

describe('format', () => {
  it('has the three animals of the spec', () => {
    expect(ANIMALS).toEqual(['camels', 'horses', 'donkeys'])
  })

  it('reads a family from flags.json with fallbacks', () => {
    expect(flagInfo([{ id: 'a', family: 'Doria', city: 'Genoa', colours: ['#fff', 'red'] }], 'a'))
      .toEqual({ id: 'a', family: 'Doria', city: 'Genoa', colours: ['#fff'] })
    expect(flagInfo(null, 'zz')).toEqual({ id: 'zz', family: 'zz', city: '', colours: [] })
  })

  it('stripes a swatch, or greys it without colours', () => {
    expect(swatchBackground([])).toBe('#64748b')
    expect(swatchBackground(['#c00'])).toBe('#c00')
    expect(swatchBackground(['#c00', '#fff'])).toBe('linear-gradient(180deg, #c00 0% 50%, #fff 50% 100%)')
  })

  it('finds a city and names a road by its two cities', () => {
    expect(cityOf(board, 'saray').name).toBe('Saray')
    expect(cityOf(board, 'nowhere')).toBe(null)
    const names = (id) => cityOf(board, id).name
    expect(roadLabel(board.roads[0], names)).toBe('Tana – Saray')
  })

  it('lists the roads that leave a city, in the board\'s order', () => {
    expect(roadsFrom(board, 'saray').map(r => [r.road.id, r.to])).toEqual([
      ['tana-saray', 'tana'], ['astrakhan-saray', 'astrakhan'], ['saray-urgench', 'urgench'],
    ])
    expect(roadsFrom(board, 'nowhere')).toEqual([])
  })

  it('says per road from the team\'s city whether it may go, and why not (D2)', () => {
    const state = { roads: { 'tana-saray': { animal: 'horses', flag: 'a' }, 'tana-astrakhan': { animal: 'camels', flag: 'b' } } }
    const team = { city: 'tana', hand: { camels: 0, horses: 2, donkeys: 3 } }
    expect(travelOptions(board, state, team).map(o => [o.to, o.animal, o.ok, o.why])).toEqual([
      ['saray', 'horses', true, null],
      ['astrakhan', 'camels', false, 'no_card'],
    ])
    expect(travelOptions(board, { roads: {} }, team).every(o => o.why === 'no_animal')).toBe(true)
  })

  it('finds the road a team laid on this round', () => {
    const state = { roads: { 'tana-saray': { animal: 'horses', flag: 'a' } } }
    expect(laidBy(state, 'a')).toEqual({ road: 'tana-saray', animal: 'horses' })
    expect(laidBy(state, 'b')).toBe(null)
  })

  it('counts the seconds down on the server\'s clock, whatever this screen\'s clock says', () => {
    // The server says it is 1000 while this tablet thinks it is 990: 10 s ahead.
    const offset = clockOffset({ now: 1000 }, 990_000)
    expect(offset).toBe(10)
    expect(secondsLeft(1060, offset, 990_000)).toBe(60)
    expect(secondsLeft(1060, offset, 1_049_500)).toBe(1)
    expect(secondsLeft(1060, offset, 2_000_000)).toBe(0)
    expect(secondsLeft(null, offset)).toBe(null)
    expect(clockOffset({})).toBe(0)
  })

  it('ranks by seals, equal seals share a place (S8)', () => {
    const teams = [{ flag: 'a', seals: ['saray'] }, { flag: 'b', seals: ['saray', 'urgench'] }, { flag: 'c', seals: ['astrakhan'] }, { flag: 'd' }]
    expect(sealCount(teams[3])).toBe(0)
    expect(places(teams).map(p => [p.team.flag, p.place])).toEqual([['b', 1], ['a', 2], ['c', 2], ['d', 4]])
    expect(rankOf(teams, 'c')).toBe(2)
    expect(rankOf(teams, 'zz')).toBe(null)
  })

  it('on equal seals, the team that reached them first ranks higher; only a true tie shares (F5)', () => {
    const teams = [
      { flag: 'late', seals: ['saray'], sealed_at: 5 },
      { flag: 'early', seals: ['astrakhan'], sealed_at: 3 },
      { flag: 'none1', seals: [] },
      { flag: 'none2' },
    ]
    expect(places(teams).map(p => [p.team.flag, p.place])).toEqual([['early', 1], ['late', 2], ['none1', 3], ['none2', 3]])
  })

  it('frees a released flag', () => {
    expect([...takenFlags({ flags_taken: ['a'] })]).toEqual(['a'])
    expect([...takenFlags({ teams: [{ flag: 'a' }, { flag: 'b', released: true }] })]).toEqual(['a'])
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
    const ended = await c.act('move').catch(e => e)
    expect([ended.status, ended.code]).toEqual([410, 'finished'])
    expect(onGone).not.toHaveBeenCalled()
    await c.act('move').catch(e => e)
    expect(onGone).toHaveBeenCalledWith(410)
  })

  it('words a refusal for the class: the server\'s own message, too many taps, or no connection', () => {
    expect(refusalText(new CaravanError(409, 'road_taken', 'Another team already laid an animal on that road.'))).toBe('Another team already laid an animal on that road.')
    expect(refusalText(new CaravanError(429))).toBe('Too many taps at once. Wait a moment.')
    expect(refusalText(new CaravanError(500))).toBe('That did not work. Try again.')
    expect(refusalText(new TypeError('Failed to fetch'))).toBe('No connection. Try again.')
  })

  it('sends acts with the team token and turns a refusal into a CaravanError', async () => {
    const fetchFn = vi.fn()
      .mockReturnValueOnce(reply(200, { state: { version: 9 }, result: {} }))
      .mockReturnValueOnce(reply(409, { error: 'no_card', message: 'You have no card for that animal.' }))
    const onState = vi.fn()
    const c = new CaravanClient({ urls: { act: '/act' }, fetchFn, doc: doc(), onState })
    c.setTeam('contarini', 'tok')
    await c.act('lay', { road: 'tana-saray', animal: 'horses' })
    expect(onState).toHaveBeenCalledWith({ version: 9 })
    const [url, init] = fetchFn.mock.calls[0]
    expect(url).toBe('/act')
    expect(init.headers['X-Caravan-Token']).toBe('tok')
    expect(JSON.parse(init.body)).toEqual({ flag: 'contarini', action: 'lay', road: 'tana-saray', animal: 'horses' })
    const err = await c.act('move', { city: 'saray' }).catch(e => e)
    expect(err).toBeInstanceOf(CaravanError)
    expect([err.status, err.code, err.message]).toEqual([409, 'no_card', 'You have no card for that animal.'])
  })
})

describe('device screens', () => {
  const me = { flag: 'a', token: 't' }
  const state = (team, phase = 'lay') => ({ phase, round: 1, roads: {}, teams: team ? [{ flag: 'a', ...team }] : [] })

  it('routes the device to one screen per phase', () => {
    expect(screenFor({ state: null })).toBe('loading')
    expect(screenFor({ state: state(null), me })).toBe('select')
    // After Ready the team names itself before it exists (D61); once it does, naming is over.
    expect(screenFor({ state: state(null), me, naming: true })).toBe('name')
    expect(screenFor({ state: state({}, 'lobby'), me, naming: true })).toBe('lobby')
    expect(screenFor({ state: state({}, 'lay'), me })).toBe('lay')
    expect(screenFor({ state: state({}, 'travel'), me })).toBe('travel')
    expect(screenFor({ state: state({}, 'finished'), me })).toBe('finished')
    expect(screenFor({ state: state({}, 'travel'), me, gone: true })).toBe('gone')
    // A team the teacher released belongs to no tablet: this one picks a flag again.
    expect(myTeam(state({ released: true }), me)).toBe(null)
    expect(screenFor({ state: state({ released: true }), me })).toBe('select')
  })

  it('does not rebuild a screen or the top bar for a team\'s seen_at, but does for what it shows', () => {
    const team = { flag: 'a', name: 'Wolves', city: 'tana', hand: { camels: 2, horses: 2, donkeys: 1 }, laid: false, seals: [], seen_at: 1 }
    const ctx = (tm, roads = {}) => ({ team: tm, state: { phase: 'lay', round: 1, roads, teams: [tm] } })
    const later = { ...team, seen_at: 99 }
    for (const key of [lay.key, travel.key, (c) => hudKey(c, c.team)]) {
      expect(key(ctx(team))).toBe(key(ctx(later)))
    }
    expect(lay.key(ctx(team))).not.toBe(lay.key(ctx(team, { 'tana-saray': { animal: 'horses', flag: 'b' } })))
    expect(travel.key(ctx(team))).not.toBe(travel.key(ctx({ ...team, city: 'saray' })))
    expect(hudKey(ctx(team), team)).not.toBe(hudKey(ctx(team), { ...team, hand: { ...team.hand, horses: 1 } }))
  })

  it('keeps em dashes and emoji out of every device and shared file', () => {
    // Paths from the repo root (vitest's cwd): jsdom's import.meta.url is not a file URL.
    const dirs = ['resources/js/caravan/device/', 'resources/js/caravan/shared/', 'resources/js/caravan/board/']
    const files = [...dirs.flatMap(d => readdirSync(d).filter(f => f.endsWith('.js')).map(f => d + f)), 'resources/js/caravan-device.js']
    for (const f of files) {
      const src = readFileSync(f, 'utf8')
      expect(src, f).not.toMatch(/—/)
      expect(src, f).not.toMatch(/\p{Extended_Pictographic}/u)
    }
  })
})
