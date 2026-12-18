import { describe, expect, it } from 'vitest'
import { columns, filterItems, sections, targets } from '../lesson-assets.js'

const items = [
  { key: 'a', name: 'Golden Bay at dusk', type: 'backdrop', style: 'History Lines', scenes: [1, 2], place: { kind: 'svg', id: 1 } },
  { key: 'b', name: 'Tasman, spyglass', type: 'character', style: 'History Lines', scenes: [2], place: { kind: 'svg', id: 2 } },
  { key: 'c', name: 'Compass', type: 'prop', style: 'History Lines', scenes: [], place: { kind: 'svg', id: 3 } },
  { key: 'd', name: 'Sailor', type: 'character', style: 'Stage library', scenes: [3], place: { kind: 'stage', bundle: 'nl', id: 'fig-sailor' } },
]
const scenes = [{ id: 1, kind: 'story' }, { id: 2, kind: 'story' }, { id: 3, kind: 'stage25d', bundle: 'nl' }, { id: 4, kind: 'stage25d', bundle: 'other' }]

describe('lesson assets', () => {
  it('filters by words, type and scene, and finds what no scene shows', () => {
    expect(filterItems(items, { q: 'SPY' }).map((a) => a.key)).toEqual(['b'])
    expect(filterItems(items, { type: 'character' }).map((a) => a.key)).toEqual(['b', 'd'])
    expect(filterItems(items, { scope: '2' }).map((a) => a.key)).toEqual(['a', 'b'])
    expect(filterItems(items, { scope: 'current', current: 3 }).map((a) => a.key)).toEqual(['d'])
    expect(filterItems(items, { scope: 'unused' }).map((a) => a.key)).toEqual(['c'])
  })

  it('shows one row per type until View all, and every match while a filter is on', () => {
    const many = Array.from({ length: 20 }, (_, i) => ({ key: `p${i}`, name: `P${i}`, type: 'prop', scenes: [] }))
    const [, , , props] = sections(many, { width: 900 })
    expect(props.limited).toBe(true)
    expect(props.shown).toHaveLength(props.n)
    expect(sections(many, { width: 900, expanded: ['prop'] })[3].shown).toHaveLength(20)
    expect(sections(many, { width: 900, filtered: true })[3].shown).toHaveLength(20)
  })

  it('fits fewer, bigger tiles as the size slider goes up', () => {
    expect(columns('prop', 900, 4).n).toBeLessThan(columns('prop', 900, 0).n)
    expect(columns('backdrop', 300, 4).n).toBe(2)
  })

  it('offers a picture only the scenes that can show it', () => {
    expect(targets(items[1], scenes).map((s) => s.id)).toEqual([1])          // a 2D figure: 2D scenes it is not in yet
    expect(targets(items[3], scenes).map((s) => s.id)).toEqual([])           // already in the only scene of its stage library
    expect(targets({ ...items[3], scenes: [] }, scenes).map((s) => s.id)).toEqual([3])
  })
})
