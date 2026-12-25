import { describe, it, expect, vi, afterEach } from 'vitest'
import { animationTimeline } from '../timeline-panel.js'
import { cityObjects, readObjectProperty, writeObjectProperty } from '../scene-objects.js'
import { applyFrameTo, frameAt } from '../scene-animation.js'
import { groupsFor, displayOf } from '../timeline-groups.js'
import { cityKey } from '../../map-annotations.js'

/**
 * A map block's focus cities on the timeline. Bart, 2026-12-19: "The map block is missing the ability to animate the
 * city", then "this is for all cities that are added. they should be animated visibly on where the timeline is at the
 * moment of adding. Always fade them in a little bit, opacity 0 > 100 in .3s. Make the cities appear for the rest of
 * the map block."
 */

const VENICE = { type: 'focus', lng: 12.33583, lat: 45.43722, label: 'Venice' }

afterEach(() => { delete window.__lessonMapApi })

describe('cityKey', () => {
  it('is the place, to about 100 m, so a rename keeps its keys', () => {
    expect(cityKey(VENICE)).toBe('12.336_45.437')
    expect(cityKey({ ...VENICE, label: 'Venezia' })).toBe(cityKey(VENICE))
  })

  it('is null without a place', () => {
    expect(cityKey({ label: 'Nowhere' })).toBeNull()
  })
})

describe('the city rows', () => {
  it('lists one object per focus city, its target the city key', () => {
    window.__lessonMapApi = { focusCities: () => [{ key: '12.336_45.437', label: 'Venice' }] }
    expect(cityObjects()).toEqual([{ target: 'city:12.336_45.437', kind: 'city', icon: 'pin', label: 'Venice' }])
  })

  it('has none without a map', () => {
    expect(cityObjects()).toEqual([])
  })

  it('reads and writes through the map', () => {
    const setCityValues = vi.fn()
    window.__lessonMapApi = { setCityValues, cityValue: (key, p) => (key === '1_2' && p === 'opacity' ? 0.5 : null) }
    expect(readObjectProperty('city:1_2', 'opacity')).toBe(0.5)
    writeObjectProperty('city:1_2', 'ring', 0.25)
    expect(setCityValues).toHaveBeenCalledWith('1_2', { ring: 0.25 })
  })

  it('shows Opacity and Ping together, as percents', () => {
    expect(groupsFor('city').map((g) => [g.id, g.props.map((p) => p.key)])).toEqual([['appearance', ['opacity', 'ring']]])
    expect(displayOf('city', 'ring').unit).toBe('%')
    expect(displayOf('city', 'opacity').unit).toBe('%')
  })

  it('plays in the lesson player through the map block', () => {
    const sink = { setCityValues: vi.fn() }
    const timeline = { tracks: [{ target: 'city:1_2', property: 'opacity', keyframes: [{ time: 2, value: 0 }, { time: 2.3, value: 1 }] }] }
    applyFrameTo(frameAt(timeline, 0), { territory: sink })
    expect(sink.setCityValues).toHaveBeenLastCalledWith('1_2', { opacity: 0 })
    applyFrameTo(frameAt(timeline, 9), { territory: sink })
    expect(sink.setCityValues).toHaveBeenLastCalledWith('1_2', { opacity: 1 })
  })
})

describe('a city just added fades in at the playhead', () => {
  const panel = (tracks = []) => {
    const p = animationTimeline({ sceneId: 'scene-1', sceneKind: 'map', tracks, targets: [], duration: 12 })
    p.$wire = { setTimeline: vi.fn() }
    return p
  }

  it('keys its opacity 0 at the playhead and 1 at 0.3 s later, and saves', () => {
    const p = panel()
    p.time = 4.05
    p.fadeInCities(['1_2'])
    const track = p.tracks.find((t) => t.target === 'city:1_2' && t.property === 'opacity')
    expect(track.keyframes.map((k) => [k.time, k.value])).toEqual([[4.05, 0], [4.35, 1]])
    expect(p.$wire.setTimeline).toHaveBeenCalledTimes(1)
  })

  it('stays for the rest of the block: nothing after the fade', () => {
    const p = panel()
    p.time = 4
    p.fadeInCities(['1_2'])
    expect(frameAt({ tracks: p.tracks }, 11.9)['city:1_2'].opacity).toBe(1)
    expect(frameAt({ tracks: p.tracks }, 3.9)['city:1_2'].opacity).toBe(0)
  })

  it('fits the fade into the block when the playhead is at its end', () => {
    const p = panel()
    p.time = 12
    p.fadeInCities(['1_2'])
    expect(p.tracks[0].keyframes.map((k) => k.time)).toEqual([11.7, 12])
  })

  it('leaves a city that already has keys as the teacher set them', () => {
    const own = { target: 'city:1_2', property: 'opacity', keyframes: [{ time: 1, value: 0 }, { time: 2, value: 1 }] }
    const p = panel([own])
    p.time = 5
    p.fadeInCities(['1_2'])
    expect(p.tracks).toEqual([own])
    expect(p.$wire.setTimeline).not.toHaveBeenCalled()
  })
})
