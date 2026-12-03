import { describe, it, expect } from 'vitest'
import { cityName, statusLine, teamName } from '../activity.js'

const cities = [{ id: 'tana', name: 'Tana' }, { id: 'saray', name: 'Saray' }]
const team = (extra = {}) => ({ flag: 'polo', city: 'tana', ...extra })

describe('teamName', () => {
  it('is the typed name, else the family', () => {
    expect(teamName(team({ name: 'Wolves' }))).toBe('Wolves')
    expect(teamName(team({ name: null }))).toBe('Polo')
    expect(teamName(team())).toBe('Polo')
  })
})

describe('statusLine', () => {
  it('names the city a team is in', () => {
    expect(statusLine(team(), cities)).toEqual({ kind: 'city', text: 'In Tana' })
    expect(statusLine(team({ city: 'saray' }), cities)).toEqual({ kind: 'city', text: 'In Saray' })
  })

  it('puts a team without a tablet first', () => {
    expect(statusLine(team({ released: true }), cities)).toEqual({ kind: 'waiting', text: 'Waiting for a tablet' })
  })

  it('falls back to the id for a city missing from the config', () => {
    expect(cityName(cities, 'kashgar')).toBe('kashgar')
  })
})
