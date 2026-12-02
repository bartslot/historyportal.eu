import { describe, it, expect } from 'vitest'
import { ranked, liveOrder, eventLine, toastLines, waitingFor } from '../standings.js'

const team = (flag, extra = {}) => ({ flag, stop: 0, status: 'city', silver: 40, health: 5, score: null, joined_at: 1, ...extra })

describe('ranked', () => {
  it('ranks by score, ties broken by health, and equal teams share a place', () => {
    const rows = ranked([
      team('polo', { score: 50, health: 3 }),
      team('doria', { score: 61, health: 5 }),
      team('bardi', { score: 50, health: 5 }),
      team('venier', { score: 50, health: 3 }),
    ])
    expect(rows.map(r => [r.team.flag, r.place])).toEqual([['doria', 1], ['bardi', 2], ['polo', 3], ['venier', 3]])
  })

  it('counts silver for teams the End stopped on the road', () => {
    const rows = ranked([team('polo', { silver: 12 }), team('doria', { score: 30 }), team('bardi', { silver: 44 })])
    expect(rows.map(r => r.team.flag)).toEqual(['bardi', 'doria', 'polo'])
  })

  it('never changes the teams it is given', () => {
    const teams = [team('a', { score: 1 }), team('b', { score: 2 })]
    ranked(teams)
    expect(teams.map(t => t.flag)).toEqual(['a', 'b'])
  })
})

describe('liveOrder', () => {
  it('puts finished teams first by score, then the furthest along, then silver, then join order', () => {
    const order = liveOrder([
      team('a', { stop: 4, silver: 10, joined_at: 1 }),
      team('b', { stop: 20, status: 'finished', score: 30 }),
      team('c', { stop: 9, silver: 5 }),
      team('d', { stop: 4, silver: 20, joined_at: 3 }),
      team('e', { stop: 20, status: 'finished', score: 55 }),
      team('f', { stop: 4, silver: 20, joined_at: 2 }),
    ])
    expect(order.map(t => t.flag)).toEqual(['e', 'b', 'c', 'f', 'd', 'a'])
  })
})

describe('liveOrder ties', () => {
  it('puts the healthier team first when stop and silver are equal', () => {
    const order = liveOrder([team('a', { stop: 3, health: 2, joined_at: 1 }), team('b', { stop: 3, health: 5, joined_at: 2 })])
    expect(order.map(t => t.flag)).toEqual(['b', 'a'])
  })
})

describe('waitingFor', () => {
  it('counts every unfinished team that has not moved this turn, city teams too (S12)', () => {
    const teams = [
      team('a', { status: 'road', moved_turn: 4 }),
      team('b', { status: 'road', moved_turn: 3 }),
      team('c', { status: 'road', moved_turn: null }),
      team('d', { status: 'city', moved_turn: 2 }),
      team('e', { status: 'city', moved_turn: 4 }),
      team('f', { status: 'finished', moved_turn: 1 }),
    ]
    expect(waitingFor(teams, 4)).toBe(3)
    expect(waitingFor([], 4)).toBe(0)
  })
})

describe('toastLines', () => {
  const family = (f) => ({ polo: 'Polo', doria: 'Doria' }[f] ?? f)
  const place = () => 'Almaliq'

  it('drops a team reaching Almaliq when its finish is in the same batch', () => {
    const lines = toastLines([
      { type: 'arrived', flag: 'polo', stop: 20 },
      { type: 'finished', flag: 'polo' },
      { type: 'arrived', flag: 'doria', stop: 20 },
    ], family, place)
    expect(lines).toEqual(['Polo finished.', 'Doria reached Almaliq.'])
  })

  it('never shows the same line twice', () => {
    const lines = toastLines([{ type: 'caught', flag: 'polo', turn: 3 }, { type: 'caught', flag: 'polo', turn: 3 }], family, place)
    expect(lines).toEqual(['Polo was caught.'])
  })
})

describe('eventLine', () => {
  const family = (f) => ({ polo: 'Polo' }[f] ?? f)

  it('sums up a raid', () => {
    const line = eventLine({ type: 'raid', land: 'desert', results: [
      { flag: 'a', outcome: 'shelter' }, { flag: 'b', outcome: 'safe' }, { flag: 'c', outcome: 'robbed' }, { flag: 'd', outcome: 'caught' },
    ] })
    expect(line).toBe('Raid: Desert. 2 safe, 1 robbed, 1 caught.')
    expect(eventLine({ type: 'raid', land: 'steppe', results: [] })).toBe('Raid: Steppe. Nobody was on that road.')
  })

  it('names the team and the city', () => {
    expect(eventLine({ type: 'caught', flag: 'polo' }, family)).toBe('Polo was caught.')
    expect(eventLine({ type: 'arrived', flag: 'polo', stop: 4 }, family, () => 'Astrakhan')).toBe('Polo reached Astrakhan.')
  })

  it('leaves a new turn to the turn counter', () => {
    expect(eventLine({ type: 'turn', turn: 3 })).toBeNull()
  })
})
