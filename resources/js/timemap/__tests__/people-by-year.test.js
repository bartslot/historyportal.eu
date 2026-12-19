import { describe, it, expect } from 'vitest'
import { peopleByYear, yearsFrom, PEOPLE_SHOWN } from '../people-by-year.js'

// The Netherlands as bart saw it on Dec 19: today's leader on top at 1813.
const NL = [
  { qid: 'Q1', name: 'Rob Jetten', kind: 'ruler', from: 2026, to: null },
  { qid: 'Q2', name: 'William II', kind: 'ruler', from: 1840, to: 1849 },
  { qid: 'Q3', name: 'Willem Drees', kind: 'ruler', from: 1948, to: 1958 },
  { qid: 'Q4', name: 'Wim Kok', kind: 'ruler', from: 1994, to: 2002 },
  { qid: 'Q5', name: 'William I', kind: 'ruler', from: 1813, to: 1840 },
  { qid: 'Q6', name: 'Rembrandt', kind: 'person', from: 1606, to: 1669 },
  { qid: 'Q7', name: 'Thorbecke', kind: 'person', from: 1798, to: 1872 },
]
const names = (list) => list.map((p) => p.name)

describe('yearsFrom', () => {
  it('is 0 inside the span and the distance to the nearer end outside it', () => {
    expect(yearsFrom({ from: 1840, to: 1849 }, 1845)).toBe(0)
    expect(yearsFrom({ from: 1840, to: 1849 }, 1813)).toBe(27)
    expect(yearsFrom({ from: 1840, to: 1849 }, 1900)).toBe(51)
  })
  it('treats a span with one end unknown as that one year, and no dates as furthest', () => {
    expect(yearsFrom({ from: 2026, to: null }, 2000)).toBe(26)
    expect(yearsFrom({ from: null, to: 1500 }, 1510)).toBe(10)
    expect(yearsFrom({ from: null, to: null }, 1500)).toBe(Infinity)
  })
  it('reads the printed era of a card cached before from/to were sent', () => {
    expect(yearsFrom({ era: '1840–1849' }, 1813)).toBe(27)
    expect(yearsFrom({ era: '2026–?' }, 2000)).toBe(26)
    expect(yearsFrom({ era: '-44–14' }, 0)).toBe(0)
  })
})

describe('peopleByYear', () => {
  it('puts the ruler of the year on top, then whoever led closest to it', () => {
    expect(names(peopleByYear(NL, 1813)).slice(0, 3)).toEqual(['William I', 'Thorbecke', 'William II'])
  })
  it('follows the timeline: at 1950 Drees leads, at 2026 Jetten', () => {
    expect(peopleByYear(NL, 1950)[0].name).toBe('Willem Drees')
    expect(peopleByYear(NL, 2026)[0].name).toBe('Rob Jetten')
  })
  it('puts a ruler before another person at the same distance, and keeps fame order after that', () => {
    const list = [
      { name: 'Painter', kind: 'person', from: 1800, to: 1830 },
      { name: 'King', kind: 'ruler', from: 1813, to: 1840 },
      { name: 'Queen', kind: 'ruler', from: 1810, to: 1820 },
    ]
    expect(names(peopleByYear(list, 1815))).toEqual(['King', 'Queen', 'Painter'])
  })
  it('leaves a voyage crew in story order', () => {
    const crew = [{ name: 'Captain', from: 1500 }, { name: 'Pilot', from: 1700 }]
    expect(names(peopleByYear(crew, 1700, { voyage: true }))).toEqual(['Captain', 'Pilot'])
  })
  it('cuts the list after sorting, so a far-down ruler of the year still makes it', () => {
    const many = Array.from({ length: 30 }, (_, i) => ({ name: `R${i}`, kind: 'ruler', from: 1900 + i, to: 1900 + i }))
    many.push({ name: 'Old king', kind: 'ruler', from: 1500, to: 1520 })
    const shown = peopleByYear(many, 1510)
    expect(shown).toHaveLength(PEOPLE_SHOWN)
    expect(shown[0].name).toBe('Old king')
  })
})
