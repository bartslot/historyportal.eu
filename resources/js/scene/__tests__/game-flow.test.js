import { describe, it, expect } from 'vitest'
import { gameFlowFor, playsPredict, quizArtwork } from '../game-flow.js'

describe('gameFlowFor', () => {
  it('skips a quiz scene that has no questions instead of showing the lesson-level game', () => {
    expect(gameFlowFor({ kind: 'game', game_type: 'quiz', quiz_questions: [] }, [])).toEqual({ flow: 'skip' })
  })

  it('skips an empty quiz scene even when the lesson plays a strategy game (never borrows it)', () => {
    // MP1EPN scene 7 after prod cleanup: no questions, and either no lesson game or a strategy one.
    expect(gameFlowFor({ kind: 'game', game_type: 'quiz', quiz_questions: [] }, [], 'strategy')).toEqual({ flow: 'skip' })
    expect(gameFlowFor({ kind: 'game', game_type: 'quiz' }, undefined, null)).toEqual({ flow: 'skip' })
  })

  it('runs a quiz scene with its own questions', () => {
    const q = [{ id: 1 }]
    expect(gameFlowFor({ game_type: 'quiz', quiz_questions: q }, [])).toEqual({ flow: 'quiz', questions: q })
  })

  it('falls back to the lesson questions for a quiz scene without its own', () => {
    const q = [{ id: 2 }]
    expect(gameFlowFor({ game_type: 'quiz' }, q)).toEqual({ flow: 'quiz', questions: q })
  })

  it('skips predict and team moments that carry no config', () => {
    expect(gameFlowFor({ game_type: 'predict', config: {} }).flow).toBe('skip')
    expect(gameFlowFor({ game_type: 'team' }).flow).toBe('skip')
    expect(gameFlowFor({ game_type: 'team', config: { team: {} } }).flow).toBe('team')
  })

  it('skips a predict moment that has no question yet', () => {
    expect(gameFlowFor({ game_type: 'predict', config: { predict: { question: '  ' } } }).flow).toBe('skip')
    expect(gameFlowFor({ game_type: 'predict', config: { predict: { question: 'Wat gebeurt er?' } } }).flow).toBe('predict')
  })

  it('asks about devices only when a predict moment will really play', () => {
    const empty = { kind: 'game', game_type: 'predict', config: { predict: { question: '' } } }
    const bare = { kind: 'game', game_type: 'predict', config: {} }
    const real = { kind: 'game', game_type: 'predict', config: { predict: { question: 'Wat gebeurt er?' } } }
    expect(playsPredict([empty, bare, { kind: 'narration' }])).toBe(false)
    expect(playsPredict([empty, real])).toBe(true)
  })

  it('runs a caravan scene on the class board', () => {
    expect(gameFlowFor({ kind: 'game', game_type: 'caravan', config: { caravan: {} } })).toEqual({ flow: 'caravan' })
    expect(gameFlowFor({ kind: 'game', game_type: 'caravan' })).toEqual({ flow: 'caravan' })
  })

  it('only a strategy or debate scene opens the strategy brief', () => {
    expect(gameFlowFor({ game_type: 'strategy' }).flow).toBe('strategy')
    expect(gameFlowFor({ game_type: 'debate' }).flow).toBe('strategy')
    expect(gameFlowFor({ game_type: null }).flow).toBe('skip')
    expect(gameFlowFor({ game_type: null }, [], 'strategy').flow).toBe('strategy')
  })
})

describe('quizArtwork', () => {
  const shown = { image_url: '/a.webp', location: 'Venice', year: '1271', config: { show_caption: true } }

  it('takes the quiz scene\'s own picture first', () => {
    expect(quizArtwork([shown, { image_url: '/own.webp' }], 1)).toEqual({ url: '/own.webp', place: '' })
  })

  it('else the last picture the class saw, with its place when the teacher shows it', () => {
    expect(quizArtwork([shown, { kind: 'map', location: 'Hormuz' }, { kind: 'game' }], 2)).toEqual({ url: '/a.webp', place: 'Venice, 1271' })
    expect(quizArtwork([{ ...shown, config: {} }, { kind: 'game' }], 1).place).toBe('')
  })

  it('reads a shot\'s picture, and the editor\'s storage paths', () => {
    expect(quizArtwork([{ shots: [{ image_url: '/1.webp' }, { image_url: '/2.webp' }] }, {}], 1).url).toBe('/2.webp')
    expect(quizArtwork([{ image_path: 'lessons/1/a.webp' }, {}], 1).url).toBe('/storage/lessons/1/a.webp')
  })

  it('opens a lesson on the cover, else the first picture still to come, else nothing', () => {
    expect(quizArtwork([{}, shown], 0, '/cover.webp').url).toBe('/cover.webp')
    expect(quizArtwork([{}, shown], 0).url).toBe('/a.webp')
    expect(quizArtwork([{}], 0, '/cover.webp')).toEqual({ url: '/cover.webp', place: '' })
    expect(quizArtwork([{}], 0)).toBeNull()
  })
})
