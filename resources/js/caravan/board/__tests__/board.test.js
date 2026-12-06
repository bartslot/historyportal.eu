// @vitest-environment jsdom
/**
 * The class board booted against an in-memory server: the header (round, phase, the countdown on the
 * server's clock), the map (a line per road, the laid animal at its middle, each team's token at its
 * city), seals on the cards with nothing over the map (F4), and Next (naming its phase, F1) and End sending
 * their PATCH. The rules are the server's tests.
 */
import { describe, it, expect, vi, beforeAll, afterAll } from 'vitest'

vi.mock('qrcode', () => ({ default: { toCanvas: () => Promise.resolve() } }))

const { CaravanBoard } = await import('../index.js')

const board = {
  cities: [
    { id: 'tana', name: 'Tana', lng: 39.42, lat: 47.11 },
    { id: 'astrakhan', name: 'Astrakhan', lng: 48.03, lat: 46.35 },
    { id: 'saray', name: 'Saray', lng: 47.4, lat: 47.15 },
  ],
  roads: [
    { id: 'tana-astrakhan', a: 'tana', b: 'astrakhan' },
    { id: 'tana-saray', a: 'tana', b: 'saray' },
    { id: 'astrakhan-saray', a: 'astrakhan', b: 'saray' },
  ],
  animals: ['camels', 'horses', 'donkeys'],
  rounds: 3,
}
const NOW = Math.floor(Date.now() / 1000)
const team = (flag, extra = {}) => ({ flag, name: null, city: 'tana', hand: { camels: 2, horses: 2, donkeys: 1 }, laid: false, seals: [], ...extra })

const server = {
  state: { code: 'K7QM', version: 3, phase: 'lay', round: 1, ends_at: NOW + 60, now: NOW, roads: {}, teams: [team('polo', { name: 'Wolves' }), team('doria')], flags_taken: ['polo', 'doria'], events: [], ranking: [] },
  patches: [],
  bump (patch = {}, polo = {}) {
    const s = this.state
    this.state = { ...s, ...patch, version: s.version + 1, teams: s.teams.map(tm => (tm.flag === 'polo' ? { ...tm, ...polo } : tm)) }
  },
}

const reply = (status, body) => Promise.resolve({ status, ok: status < 300, json: () => Promise.resolve(body) })

function fakeFetch (url, init = {}) {
  const body = init.body ? JSON.parse(init.body) : null
  if (init.method === 'POST') return reply(200, { state: server.state, board, device_url: 'https://x.test/caravan/K7QM' })
  if (init.method === 'PATCH') {
    server.patches.push({ url, body })
    if (body.action === 'next') server.bump({ phase: 'travel', ends_at: NOW + 90 }, { laid: false })
    if (body.action === 'end') server.bump({ phase: 'finished', ends_at: null })
    return reply(200, { state: server.state })
  }
  const since = Number(new URL(url, 'http://x').searchParams.get('since'))
  return reply(200, since === server.state.version ? { unchanged: true } : { state: server.state })
}

const $ = (sel) => document.querySelector(sel)
const $$ = (sel) => [...document.querySelectorAll(sel)]
let game
let rect

beforeAll(async () => {
  // jsdom lays nothing out: give every box the class screen's size, so the map draws and places tokens.
  rect = vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({ x: 0, y: 0, left: 0, top: 0, right: 1600, bottom: 500, width: 1600, height: 500 })
  globalThis.fetch = vi.fn(fakeFetch)
  document.body.innerHTML = '<div id="overlay"></div>'
  game = new CaravanBoard($('#overlay'), { store_url: '/caravan', run_url: '/caravan', device_url: 'https://x.test/caravan', state_url: '/caravan', poll_ms: 20, sceneId: 1 })
  await game.open({ onComplete: vi.fn() })
})

afterAll(() => {
  game.close()
  rect.mockRestore()
})

describe('class board', () => {
  it('plays a round on the map and sends Next and End', async () => {
    // The header: the round, the phase, the countdown on the server's clock.
    expect($('[data-round]').textContent).toBe('Round 1 of 3')
    expect($('header [data-phase]').textContent).toBe('Lay your animals')
    const seconds = Number($('[data-seconds]').textContent)
    expect(seconds).toBeGreaterThan(55)
    expect(seconds).toBeLessThanOrEqual(60)

    // The map: a thin line per road, every city named, every team's token at its city.
    expect($$('line[data-road]').map(n => n.dataset.road)).toEqual(['tana-astrakhan', 'tana-saray', 'astrakhan-saray'])
    expect($$('line[data-laid]')).toEqual([])
    expect($$('text[data-city]').map(n => n.textContent)).toEqual(['Tana', 'Astrakhan', 'Saray'])
    expect($('[data-token="polo"]').dataset.city).toBe('tana')
    expect($('[data-token="doria"]').dataset.city).toBe('tana')

    // A team lays horses on Tana - Saray: the road inks in with the animal at its middle, the card checks.
    server.bump({ roads: { 'tana-saray': { animal: 'horses', flag: 'polo' } } }, { laid: true })
    await vi.waitFor(() => expect($('[data-road-animal="tana-saray"]')).toBeTruthy())
    expect($('[data-road-animal="tana-saray"]').dataset.animal).toBe('horses')
    expect($('line[data-road="tana-saray"]').hasAttribute('data-laid')).toBe(true)
    expect($('[data-card="polo"] [data-card-laid]').classList.contains('hidden')).toBe(false)

    // Next: the travel phase, the countdown starts again.
    $('[data-action="next"]').click()
    await vi.waitFor(() => expect($('header [data-phase]').textContent).toBe('Travel'))
    expect(server.patches.at(-1)).toEqual({ url: '/caravan/K7QM', body: { action: 'next', from: '1:lay' } })
    expect(Number($('[data-seconds]').textContent)).toBeGreaterThan(85)
    expect($('[data-card="polo"] [data-card-laid]').classList.contains('hidden')).toBe(true)

    // A team travels to Saray and takes its seal: the token moves, the card counts it, no toast over the map.
    server.bump({ events: [{ id: 1, type: 'seal', flag: 'polo', city: 'saray' }] }, { city: 'saray', seals: ['saray'], sealed_at: 1 })
    await vi.waitFor(() => expect($('[data-token="polo"]').dataset.city).toBe('saray'))
    expect($('[data-card="polo"] [data-card-seals]').textContent).toBe('1')
    await new Promise(r => setTimeout(r, 50))
    expect($('[data-toast]')?.textContent ?? '').toBe('')

    // End asks first, then ends the game for every team: the podium.
    $('[data-action="end"]').click()
    $('[data-action="end-confirm"]').click()
    await vi.waitFor(() => expect($('[data-podium]')).toBeTruthy())
    expect(server.patches.at(-1).body).toEqual({ action: 'end' })
  })
})
