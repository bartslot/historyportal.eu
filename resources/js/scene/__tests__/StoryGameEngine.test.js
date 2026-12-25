import { describe, it, expect, vi } from 'vitest'
import { StoryGameEngine } from '../StoryGameEngine.js'

const host = () => document.createElement('div')

// Scene queue fixture: intro, then 3 branch groups (question + option_a + option_b),
// then an outro — mirrors the Setup → Keuze → Gevolg → … story_game spine.
const optionScene = (group, role, label, effects = null) => ({
  kind: 'scene',
  branch_group: group,
  branch_role: role,
  branch_choice_label: label,
  config: effects ? { branch_effects: effects } : null,
})

const questionScene = (group) => ({ kind: 'scene', branch_group: group, branch_role: 'question' })

const buildScenes = () => [
  { kind: 'scene' },                                                            // 0 intro
  questionScene(1),                                                             // 1
  optionScene(1, 'option_a', 'Stuur de cavalerie', { deltas: { morale: 10, troops: -15 }, consequence_line: 'De modder eist zijn tol.' }), // 2
  optionScene(1, 'option_b', 'Wacht tot de grond droogt'),                      // 3
  { kind: 'scene' },                                                            // 4 gevolg
  questionScene(2),                                                             // 5
  optionScene(2, 'option_a', 'Val aan'),                                        // 6
  optionScene(2, 'option_b', 'Trek terug', { deltas: { morale: -80 }, historical_note: 'In werkelijkheid…' }), // 7
  questionScene(3),                                                             // 8
  optionScene(3, 'option_a', 'Onderhandel'),                                    // 9
  optionScene(3, 'option_b', 'Vecht door'),                                     // 10
  { kind: 'scene' },                                                            // 11 slot
]

const METERS = [
  { key: 'morale', label: 'Moreel', icon: 'ti-flame', start: 70 },
  { key: 'troops', label: 'Manschappen', icon: 'ti-users', start: 100 },
]

const makeEngine = (overrides = {}) => {
  const onAdvanceTo = vi.fn()
  const onOverrideContinue = vi.fn()
  const engine = new StoryGameEngine(host(), {
    meters: METERS,
    failThreshold: 0,
    scenes: buildScenes(),
    onAdvanceTo,
    onOverrideContinue,
    ...overrides,
  })
  return { engine, onAdvanceTo, onOverrideContinue }
}

afterEach(() => {
  // The meter HUD is appended to document.body — clean it between tests.
  document.body.innerHTML = ''
  delete window.__storyGame
})

describe('StoryGameEngine.resolveGroups (pure)', () => {
  it('resolves question + 2 options per group across 3 groups', () => {
    const groups = StoryGameEngine.resolveGroups(buildScenes())
    expect(groups.size).toBe(3)

    const g1 = groups.get(1)
    expect(g1.question).toBe(1)
    expect(g1.options.map(o => o.index)).toEqual([2, 3])
    expect(g1.options[0].role).toBe('option_a')
    expect(g1.options[0].label).toBe('Stuur de cavalerie')
    expect(g1.afterIndex).toBe(4) // first scene after the group

    const g3 = groups.get(3)
    expect(g3.question).toBe(8)
    expect(g3.afterIndex).toBe(11)
  })

  it('drops incomplete groups (fewer than 2 options) and ignores non-branch scenes', () => {
    const scenes = [
      { kind: 'scene' },
      questionScene(9),
      optionScene(9, 'option_a', 'Alleen'),
    ]
    const groups = StoryGameEngine.resolveGroups(scenes)
    expect(groups.size).toBe(0)
  })

  it('supports groups without a question scene', () => {
    const scenes = [optionScene(5, 'option_a', 'A'), optionScene(5, 'option_b', 'B')]
    const groups = StoryGameEngine.resolveGroups(scenes)
    expect(groups.get(5).question).toBeNull()
    expect(groups.get(5).afterIndex).toBe(2)
  })

  it('takes a map scene into a run like any other shot (a 3D lesson shows where the choice leads)', () => {
    const scenes = [optionScene(6, 'option_a', 'West'), { ...optionScene(6, 'option_a'), kind: 'map', branch_choice_label: null }, optionScene(6, 'option_b', 'Oost')]
    const groups = StoryGameEngine.resolveGroups(scenes)
    expect(groups.get(6).options.map(o => [o.index, o.last])).toEqual([[0, 1], [2, 2]])
    expect(StoryGameEngine.computeBeforePlay(groups, { 6: { role: 'option_b' } }, 1, scenes[1])).toBe(3)
  })
})

describe('StoryGameEngine.computeBeforePlay (pure)', () => {
  const groups = StoryGameEngine.resolveGroups(buildScenes())
  const scenes = buildScenes()

  it('returns null for normal and question scenes', () => {
    expect(StoryGameEngine.computeBeforePlay(groups, {}, 0, scenes[0])).toBeNull()
    expect(StoryGameEngine.computeBeforePlay(groups, {}, 1, scenes[1])).toBeNull()
  })

  it('returns the reconvergence index for a non-chosen option', () => {
    const choices = { 1: { role: 'option_a', optionIndex: 2 } }
    expect(StoryGameEngine.computeBeforePlay(groups, choices, 3, scenes[3])).toBe(4)
  })

  it('returns null for the chosen option (it plays)', () => {
    const choices = { 1: { role: 'option_b', optionIndex: 3 } }
    expect(StoryGameEngine.computeBeforePlay(groups, choices, 3, scenes[3])).toBeNull()
  })

  it("returns 'hold' when an unchosen group is entered at an option", () => {
    expect(StoryGameEngine.computeBeforePlay(groups, {}, 2, scenes[2])).toBe('hold')
  })
})

describe('StoryGameEngine.applyDeltas (pure)', () => {
  it('applies deltas immutably and clamps to 0-100', () => {
    const meters = { morale: 95, troops: 10 }
    const next = StoryGameEngine.applyDeltas(meters, { morale: 20, troops: -25 })
    expect(next).toEqual({ morale: 100, troops: 0 })
    expect(meters).toEqual({ morale: 95, troops: 10 }) // original untouched
  })

  it('ignores unknown keys and non-numeric values', () => {
    const next = StoryGameEngine.applyDeltas({ morale: 50 }, { unknown: -99, morale: 'veel' })
    expect(next).toEqual({ morale: 50 })
  })
})

describe('StoryGameEngine.isGameOver (pure)', () => {
  it('detects a meter at or below the fail threshold', () => {
    expect(StoryGameEngine.isGameOver({ a: 1, b: 50 }, 0)).toBe(false)
    expect(StoryGameEngine.isGameOver({ a: 0, b: 50 }, 0)).toBe(true)
    expect(StoryGameEngine.isGameOver({ a: 10, b: 50 }, 10)).toBe(true)
  })
})

describe('StoryGameEngine DOM + flow', () => {
  it('renders one HUD segment per meter on construction', () => {
    makeEngine()
    const hud = document.body.querySelector('[data-sg-hud]')
    expect(hud).not.toBeNull()
    expect(hud.children.length).toBe(METERS.length)
    expect(hud.textContent).toContain('Moreel')
    expect(hud.textContent).toContain('Manschappen')
  })

  it('shows a choice overlay with two ESCAPED option labels after a question ends', () => {
    const scenes = buildScenes()
    scenes[2].branch_choice_label = '<img src=x onerror=alert(1)>'
    const { engine } = makeEngine({ scenes })

    const took = engine.handleSceneEnd(1, scenes[1])
    expect(took).toBe(true)

    const buttons = engine.host.querySelectorAll('[data-sg-option]')
    expect(buttons.length).toBe(2)
    expect(buttons[0].textContent).toBe('<img src=x onerror=alert(1)>') // literal text…
    expect(buttons[0].querySelector('img')).toBeNull()                  // …never markup
  })

  it('picking an option records the choice and advances to its index (double-click guarded)', () => {
    const scenes = buildScenes()
    const { engine, onAdvanceTo } = makeEngine({ scenes })
    engine.handleSceneEnd(1, scenes[1])

    const optionB = engine.host.querySelector('[data-sg-option="option_b"]')
    optionB.click()
    optionB.click() // rapid double-click → ignored

    expect(onAdvanceTo).toHaveBeenCalledTimes(1)
    expect(onAdvanceTo).toHaveBeenCalledWith(3)
    expect(engine.state.choices).toEqual({ 1: 'option_b' })
  })

  it("beforePlay shows the overlay ('hold') for a question-less group", () => {
    const scenes = [optionScene(5, 'option_a', 'A'), optionScene(5, 'option_b', 'B'), { kind: 'scene' }]
    const { engine } = makeEngine({ scenes })

    expect(engine.beforePlay(0, scenes[0])).toBe('hold')
    expect(engine.host.querySelectorAll('[data-sg-option]').length).toBe(2)
  })

  it('applies deltas after the chosen option ends, then reconverges past the group', () => {
    vi.useFakeTimers()
    const scenes = buildScenes()
    const { engine, onAdvanceTo } = makeEngine({ scenes })

    engine.handleSceneEnd(1, scenes[1])
    engine.host.querySelector('[data-sg-option="option_a"]').click() // → index 2
    onAdvanceTo.mockClear()

    const took = engine.handleSceneEnd(2, scenes[2])
    expect(took).toBe(true)
    expect(engine.state.meters).toEqual({ morale: 80, troops: 85 }) // 70+10, 100−15

    // Consequence caption is up; auto-dismiss then reconverge to afterIndex (4).
    expect(engine.host.querySelector('[data-sg-consequence]')).not.toBeNull()
    vi.runAllTimers()
    expect(onAdvanceTo).toHaveBeenCalledWith(4)
    vi.useRealTimers()
  })

  it('game over at threshold → restart restores the choice-time snapshot and increments restarts', () => {
    const scenes = buildScenes()
    const { engine, onAdvanceTo } = makeEngine({ scenes })

    // Group 2: option_b drops morale by 80 (70 → 0 clamped) → game over.
    engine.handleSceneEnd(5, scenes[5])
    engine.host.querySelector('[data-sg-option="option_b"]').click() // → index 7
    onAdvanceTo.mockClear()

    engine.handleSceneEnd(7, scenes[7]) // no consequence_line → straight to game over
    const interstitial = engine.host.querySelector('[data-sg-gameover]')
    expect(interstitial).not.toBeNull()
    expect(interstitial.textContent).toContain('History nearly went differently')
    expect(interstitial.textContent).toContain('In werkelijkheid…')
    expect(engine.state.survived).toBe(false)

    engine.host.querySelector('[data-sg-restart]').click()
    expect(engine.state.meters).toEqual({ morale: 70, troops: 100 }) // snapshot restored
    expect(engine.state.restarts).toBe(1)
    expect(engine.state.survived).toBe(true)                          // fresh attempt
    expect(engine.state.choices[2]).toBeUndefined()                   // choice cleared
    expect(onAdvanceTo).toHaveBeenCalledWith(5)                       // back to the question
  })

  it('teacher override on game over calls onOverrideContinue and keeps survived=false', () => {
    const scenes = buildScenes()
    const { engine, onOverrideContinue } = makeEngine({ scenes })

    engine.handleSceneEnd(5, scenes[5])
    engine.host.querySelector('[data-sg-option="option_b"]').click()
    engine.handleSceneEnd(7, scenes[7])

    engine.host.querySelector('[data-sg-override]').click()
    expect(onOverrideContinue).toHaveBeenCalledTimes(1)
    expect(engine.state.survived).toBe(false)
  })

  it('handleSceneEnd returns false for non-branch scenes and absent effects yield no caption', () => {
    vi.useFakeTimers()
    const scenes = buildScenes()
    const { engine, onAdvanceTo } = makeEngine({ scenes })

    expect(engine.handleSceneEnd(0, scenes[0])).toBe(false)

    // Group 3, option_a has NO branch_effects → no deltas, no caption, direct reconverge.
    engine.handleSceneEnd(8, scenes[8])
    engine.host.querySelector('[data-sg-option="option_a"]').click() // → index 9
    onAdvanceTo.mockClear()
    engine.handleSceneEnd(9, scenes[9])
    expect(engine.host.querySelector('[data-sg-consequence]')).toBeNull()
    expect(onAdvanceTo).toHaveBeenCalledWith(11)
    vi.useRealTimers()
  })

  it('showSummaryInto renders picked labels, final meters, survived and restarts; removes the HUD', () => {
    const scenes = buildScenes()
    const { engine } = makeEngine({ scenes })

    engine.handleSceneEnd(1, scenes[1])
    engine.host.querySelector('[data-sg-option="option_a"]').click()

    const target = document.createElement('div')
    engine.showSummaryInto(target)

    const summary = target.querySelector('[data-sg-summary]')
    expect(summary).not.toBeNull()
    expect(summary.textContent).toContain('Stuur de cavalerie')
    expect(summary.textContent).toContain('Survived!')
    expect(summary.textContent).toContain('Moreel')
    expect(document.body.querySelector('[data-sg-hud]')).toBeNull() // HUD removed
  })

  // Pair test round 4: the cards were written in Dutch, so an English class read Dutch.
  it('speaks the lesson language: English by default, Dutch from the published dictionary', () => {
    const scenes = buildScenes()
    const { engine } = makeEngine({ scenes })
    engine.handleSceneEnd(1, scenes[1])
    expect(engine.host.textContent).toContain('What do you do?')
    expect(engine.host.textContent).not.toContain('Wat doe je?')
    engine.host.querySelector('[data-sg-option="option_a"]').click()

    window.__lpLang = { 'Your story': 'Jullie verhaal', 'Survived!': 'Overleefd!' }
    try {
      const target = document.createElement('div')
      engine.showSummaryInto(target)
      expect(target.textContent).toContain('Jullie verhaal')
      expect(target.textContent).toContain('Overleefd!')
    } finally {
      delete window.__lpLang
    }
  })

  it('exposes window.__storyGame and a state snapshot', () => {
    const { engine } = makeEngine()
    expect(window.__storyGame).toBe(engine)
    expect(engine.state).toEqual({
      choices: {},
      meters: { morale: 70, troops: 100 },
      survived: true,
      restarts: 0,
    })
  })
})

// An option may be a RUN of 1-3 consecutive shots (lessons:import-25d): the first carries label + effects.
describe('StoryGameEngine option runs', () => {
  const runScenes = () => [
    { kind: 'scene' },                                                                       // 0
    questionScene(1),                                                                        // 1
    optionScene(1, 'option_a', 'Trek de steen', { deltas: { morale: 10 }, consequence_line: 'Moe maar blij.' }), // 2
    { kind: 'scene', branch_group: 1, branch_role: 'option_a' },                             // 3
    { kind: 'scene', branch_group: 1, branch_role: 'option_a' },                             // 4
    optionScene(1, 'option_b', 'Wacht', { deltas: { troops: -20 } }),                        // 5
    { kind: 'scene', branch_group: 1, branch_role: 'option_b' },                             // 6
    { kind: 'scene' },                                                                       // 7 rejoin
  ]

  it('resolves one option per role with its first and last index', () => {
    const g = StoryGameEngine.resolveGroups(runScenes()).get(1)
    expect(g.options.map(o => [o.role, o.index, o.last, o.label])).toEqual([
      ['option_a', 2, 4, 'Trek de steen'],
      ['option_b', 5, 6, 'Wacht'],
    ])
    expect(g.options[0].effects.deltas).toEqual({ morale: 10 })
    expect(g.afterIndex).toBe(7)
  })

  it('takes label and effects from a later shot when the first has none', () => {
    const scenes = runScenes()
    scenes[5] = { kind: 'scene', branch_group: 1, branch_role: 'option_b' }
    scenes[6] = optionScene(1, 'option_b', 'Later', { deltas: { troops: 5 } })
    const b = StoryGameEngine.resolveGroups(scenes).get(1).options[1]
    expect([b.label, b.effects.deltas]).toEqual(['Later', { troops: 5 }])
  })

  it('plays every shot of the chosen run, skips the sibling run, applies effects once at the run end', () => {
    vi.useFakeTimers()
    const scenes = runScenes()
    const { engine, onAdvanceTo } = makeEngine({ scenes })
    engine.handleSceneEnd(1, scenes[1])
    expect(engine.host.querySelectorAll('[data-sg-option]').length).toBe(2) // two buttons, not five
    engine.host.querySelector('[data-sg-option="option_a"]').click()
    expect(onAdvanceTo).toHaveBeenLastCalledWith(2)

    for (const i of [2, 3, 4]) expect(engine.beforePlay(i, scenes[i])).toBeNull()
    expect(engine.beforePlay(5, scenes[5])).toBe(7)
    expect(engine.handleSceneEnd(2, scenes[2])).toBe(false) // mid-run: the player advances to 3
    expect(engine.handleSceneEnd(3, scenes[3])).toBe(false)
    expect(engine.state.meters.morale).toBe(70)

    expect(engine.handleSceneEnd(4, scenes[4])).toBe(true)
    expect(engine.state.meters).toEqual({ morale: 80, troops: 100 })
    vi.runAllTimers()
    expect(onAdvanceTo).toHaveBeenLastCalledWith(7)
    vi.useRealTimers()
  })

  it('option_b run: plays 5 and 6, applies its effects after 6', () => {
    const scenes = runScenes()
    const { engine, onAdvanceTo } = makeEngine({ scenes })
    engine.handleSceneEnd(1, scenes[1])
    engine.host.querySelector('[data-sg-option="option_b"]').click()
    expect(onAdvanceTo).toHaveBeenLastCalledWith(5)
    expect(engine.beforePlay(3, scenes[3])).toBe(7)
    expect(engine.handleSceneEnd(5, scenes[5])).toBe(false)
    expect(engine.handleSceneEnd(6, scenes[6])).toBe(true)
    expect(engine.state.meters).toEqual({ morale: 70, troops: 80 })
    expect(onAdvanceTo).toHaveBeenLastCalledWith(7) // no consequence line: straight on
  })
})

describe('StoryGameEngine without class meters (choices alone)', () => {
  // The imported Twine shape: Venice asks, Destination | Cargo, both go on to Embark.
  const scenes = () => [
    questionScene(1),                                       // 0 Venice
    optionScene(1, 'option_a', 'Ask Niccolò'),              // 1 Destination
    optionScene(1, 'option_b', 'Watch the sailors'),        // 2 Cargo
    { kind: 'scene' },                                      // 3 Embark
  ]

  it('asks at the question, plays only the picked option, then goes on at the join', () => {
    const queue = scenes()
    const { engine, onAdvanceTo } = makeEngine({ meters: [], scenes: queue })

    expect(document.querySelector('[data-sg-hud]')).toBeNull()   // no meter bar
    expect(engine.handleSceneEnd(0, queue[0])).toBe(true)
    expect([...engine.host.querySelectorAll('[data-sg-option]')].map((b) => b.textContent)).toEqual(['Ask Niccolò', 'Watch the sailors'])

    engine.host.querySelector('[data-sg-option="option_b"]').click()
    expect(onAdvanceTo).toHaveBeenLastCalledWith(2)              // Cargo, Destination skipped

    expect(engine.handleSceneEnd(2, queue[2])).toBe(true)
    expect(onAdvanceTo).toHaveBeenLastCalledWith(3)              // Embark
    expect(engine.state.survived).toBe(true)
    expect(engine.state.meters).toEqual({})
  })
})

describe('StoryGameEngine.startAt (editor Play on a branch option)', () => {
  it('plays the selected option instead of holding for the choice', () => {
    const { engine } = makeEngine()
    const scenes = buildScenes()
    expect(engine.beforePlay(3, scenes[3])).toBe('hold')
    const { engine: fresh } = makeEngine()
    fresh.startAt(scenes[3])
    expect(fresh.beforePlay(3, scenes[3])).toBeNull()
    expect(fresh.beforePlay(2, scenes[2])).toBe(4)
  })

  it('leaves a plain scene and a question alone', () => {
    const { engine } = makeEngine()
    const scenes = buildScenes()
    engine.startAt(scenes[0]); engine.startAt(scenes[1])
    expect(engine.beforePlay(2, scenes[2])).toBe('hold')
  })
})
