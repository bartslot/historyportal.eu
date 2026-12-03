import { describe, it, expect } from 'vitest'
import { statusLine, teamName } from '../activity.js'

const stops = [
  { i: 0, id: 'tana', kind: 'city', name: 'Tana' },
  { i: 1, id: 'q1', kind: 'event', name: 'Steppe' },
  { i: 2, id: 'village1', kind: 'village', name: 'Village' },
  { i: 3, id: 'volga', kind: 'river', name: 'Volga' },
  { i: 4, id: 'astrakhan', kind: 'city', name: 'Astrakhan' },
]
const team = (extra = {}) => ({ flag: 'polo', stop: 0, last_city: 0, status: 'city', card: null, ...extra })

describe('teamName', () => {
  it('is the typed name, else the family', () => {
    expect(teamName(team({ name: 'Wolves' }))).toBe('Wolves')
    expect(teamName(team({ name: null }))).toBe('Polo')
    expect(teamName(team())).toBe('Polo')   // a game from before names
  })
})

describe('statusLine', () => {
  it('names the city a team is in', () => {
    expect(statusLine(team(), stops)).toEqual({ kind: 'city', text: 'In Tana' })
  })

  it('counts the stops on the road to the next city', () => {
    expect(statusLine(team({ status: 'road', stop: 2, leg: { to: 4 } }), stops)).toEqual({ kind: 'road', text: 'Road to Astrakhan, 2 of 4' })
    expect(statusLine(team({ status: 'road', stop: 0 }), stops).text).toBe('Road to Astrakhan, 0 of 4')   // no leg: from the stops
  })

  it('puts a team without a tablet, the end and a card first', () => {
    expect(statusLine(team({ status: 'road', stop: 1, card: { id: 'broken_axle' } }), stops)).toEqual({ kind: 'card', text: 'Broken axle: choosing' })
    expect(statusLine(team({ status: 'finished', stop: 4 }), stops)).toEqual({ kind: 'finished', text: 'Home in Astrakhan' })
    expect(statusLine(team({ released: true, status: 'road' }), stops)).toEqual({ kind: 'waiting', text: 'Waiting for a tablet' })
  })
})
