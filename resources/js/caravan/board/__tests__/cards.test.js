// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('qrcode', () => ({ default: { toCanvas: () => Promise.resolve() } }))

const { TeamCards } = await import('../cards.js')
const { Lobby } = await import('../lobby.js')
const { renderPodium } = await import('../podium.js')

const cities = [{ id: 'tana', name: 'Tana' }, { id: 'saray', name: 'Saray' }]
const team = (flag, extra = {}) => ({ flag, name: null, city: 'tana', hand: { camels: 2, horses: 2, donkeys: 1 }, laid: false, seals: [], joined_at: 1, ...extra })
const $ = (sel) => document.querySelector(sel)
const $$ = (sel) => [...document.querySelectorAll(sel)]

beforeEach(() => { document.body.replaceChildren() })

describe('TeamCards', () => {
  const mount = () => {
    const onRelease = vi.fn()
    const onResetName = vi.fn()
    const cards = new TeamCards(document.body, { cities, onRelease, onResetName })
    return { cards, onRelease, onResetName }
  }

  it('shows a card per team in ranking order with its name, city and seals, the family as the tooltip', () => {
    const { cards } = mount()
    cards.update({ phase: 'travel', teams: [team('polo', { name: 'Wolves' }), team('doria', { city: 'saray', seals: ['saray'] })] })

    expect($$('[data-card]').map(c => c.dataset.card)).toEqual(['doria', 'polo'])   // most seals first
    expect($('[data-card="polo"]').textContent).toContain('Wolves')
    expect($('[data-card="polo"] button').title).toBe('Polo')                         // the family, also on the flag
    expect($('[data-card="polo"] [data-card-status]').textContent).toBe('In Tana')
    expect($('[data-card="doria"] [data-card-status]').textContent).toBe('In Saray')
    expect($('[data-card="doria"]').textContent).toContain('Doria')                  // no typed name: the family is the name
    expect($('[data-card="doria"] [data-card-seals]').textContent).toBe('1')
    expect($('[data-card="doria"] [data-card-seals]').getAttribute('aria-label')).toBe('1 seal')
    expect($('[data-card="polo"] [data-card-seals]').textContent).toBe('0')
  })

  it('checks a team that laid its animal, only in the lay phase', () => {
    const { cards } = mount()
    const laid = (flag) => !$(`[data-card="${flag}"] [data-card-laid]`).classList.contains('hidden')
    cards.update({ phase: 'lay', teams: [team('polo', { laid: true }), team('doria')] })
    expect(laid('polo')).toBe(true)
    expect($('[data-card="polo"] [data-card-laid]').textContent).toBe('Laid')
    expect(laid('doria')).toBe(false)
    cards.update({ phase: 'travel', teams: [team('polo', { laid: true }), team('doria')] })
    expect(laid('polo')).toBe(false)
  })

  it('keeps a card and fills it again, dims a team without a tablet, and drops a team that left', () => {
    const { cards } = mount()
    cards.update({ phase: 'lay', teams: [team('polo'), team('doria')] })
    const polo = $('[data-card="polo"]')
    cards.update({ phase: 'lay', teams: [team('polo', { released: true, name: 'Wolves' })] })

    expect($('[data-card="polo"]')).toBe(polo)
    expect(polo.classList.contains('opacity-60')).toBe(true)
    expect(polo.querySelector('[data-card-status]').textContent).toBe('Waiting for a tablet')
    expect($('[data-card="doria"]')).toBeNull()
  })

  it('lets the teacher in again with the key and reset a typed name, not a family', () => {
    const { cards, onRelease, onResetName } = mount()
    cards.update({ phase: 'lay', teams: [team('polo', { name: 'Rude' }), team('doria')] })

    $('[data-card="polo"] [data-action="release"]').click()
    expect(onRelease).toHaveBeenCalledWith('polo')

    $('[data-card="doria"] button').click()
    expect($('[data-action="reset-name"]')).toBeNull()                               // no typed name: nothing to reset
    $('[data-card="polo"] button').click()
    $('[data-action="reset-name"]').click()
    expect(onResetName).toHaveBeenCalledWith('polo')
    expect($('[data-action="reset-name"]')).toBeNull()
  })
})

describe('Lobby', () => {
  const mount = () => {
    const onResetName = vi.fn()
    const lobby = new Lobby(document.body, { code: 'A2FD', joinUrl: 'https://x.test/caravan/A2FD', enterUrl: 'https://x.test/caravan', onStart: vi.fn(), onSkip: vi.fn(), onResetName })
    return { lobby, onResetName }
  }

  it('shows where to join and only the teams that joined, with their names', () => {
    const { lobby } = mount()
    lobby.update({ teams: [] })
    expect(document.body.textContent).toContain('Join at x.test/caravan')
    expect(document.body.textContent).toContain('Waiting for teams')
    expect($('[data-action="start"]').disabled).toBe(true)

    lobby.update({ teams: [team('polo', { name: 'Wolves' }), team('doria')] })
    expect($$('[data-tile]').map(t => t.dataset.tile)).toEqual(['polo', 'doria'])
    expect($('[data-tile="polo"]').textContent).toContain('Wolves')
    expect($('[data-tile="doria"]').textContent).toBe('Doria')
    expect(document.body.textContent).toContain('2 teams')
    expect($('[data-action="start"]').disabled).toBe(false)
  })

  it('offers Reset name on a tile with a typed name', () => {
    const { lobby, onResetName } = mount()
    lobby.update({ teams: [team('polo', { name: 'Rude' })] })
    $('[data-tile="polo"] button').click()
    $('[data-action="reset-name"]').click()
    expect(onResetName).toHaveBeenCalledWith('polo')
  })
})

describe('renderPodium', () => {
  const podium = (teams) => document.body.appendChild(renderPodium({ teams }, { onContinue: () => {} }))

  it('says why equal seals stand on different steps (G5)', () => {
    podium([team('polo', { seals: ['saray'], sealed_at: 4 }), team('doria', { seals: ['saray'], sealed_at: 2 }), team('bardi')])
    expect($('[data-tie-break]').textContent).toBe('Same seals: the team that got there first is ahead.')
  })

  it('says nothing when the seals differ or the place is shared', () => {
    podium([team('polo', { seals: ['saray', 'otrar'], sealed_at: 4 }), team('doria', { seals: ['saray'], sealed_at: 2 }), team('bardi')])
    expect($('[data-tie-break]')).toBeNull()
    document.body.replaceChildren()
    podium([team('polo'), team('doria'), team('bardi')])
    expect($('[data-tie-break]')).toBeNull()
  })
})
