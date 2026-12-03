import { describe, it, expect } from 'vitest'
import { ranked, liveOrder, toastLines } from '../standings.js'

const team = (flag, seals = [], extra = {}) => ({ flag, seals, ...extra })

describe('ranked', () => {
  it('ranks by seals, and equal teams share a place (S8)', () => {
    const rows = ranked([team('polo', ['saray']), team('doria', ['saray', 'urgench']), team('bardi', ['otrar']), team('venier')])
    expect(rows.map(r => [r.team.flag, r.place])).toEqual([['doria', 1], ['polo', 2], ['bardi', 2], ['venier', 4]])
  })

  it('never changes the teams it is given', () => {
    const teams = [team('a'), team('b', ['saray'])]
    ranked(teams)
    expect(teams.map(t => t.flag)).toEqual(['a', 'b'])
  })
})

describe('liveOrder', () => {
  it('puts the most seals first, equal teams in the order they joined', () => {
    const order = liveOrder([team('a'), team('b', ['saray']), team('c'), team('d', ['saray', 'otrar']), team('e', ['urgench'])])
    expect(order.map(t => t.flag)).toEqual(['d', 'b', 'e', 'a', 'c'])
  })
})

describe('toastLines', () => {
  const name = (f) => ({ polo: 'Wolves', doria: 'Doria' }[f] ?? f)
  const place = (c) => ({ saray: 'Saray', otrar: 'Otrar' }[c] ?? c)

  it('announces a team that took a seal, by its name and the city', () => {
    const lines = toastLines([
      { id: 1, type: 'seal', flag: 'polo', city: 'saray' },
      { id: 2, type: 'seal', flag: 'doria', city: 'otrar' },
    ], name, place)
    expect(lines).toEqual(['Wolves reached Saray.', 'Doria reached Otrar.'])
  })

  it('says nothing for other events, and never the same line twice', () => {
    const seal = { type: 'seal', flag: 'polo', city: 'saray' }
    expect(toastLines([{ id: 1, type: 'lay', flag: 'polo' }], name, place)).toEqual([])
    expect(toastLines([{ id: 1, ...seal }, { id: 2, ...seal }], name, place)).toEqual(['Wolves reached Saray.'])
  })
})
