import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { QuizOverlay } from '../QuizOverlay.js'

/**
 * The quiz card navigates itself.
 *
 * Reported as "can we not show the next and previous buttons? selecting the answer is next" and
 * "why the continue button — just auto continue after showing a countdown". Answering is the only
 * control: the card holds long enough to read the feedback, then moves on, and the end screen
 * counts down and hands the lesson back on its own. These tests own that contract, because it is
 * all timer-driven and a browser tab that loses focus throttles exactly those timers.
 */

const QUESTIONS = [
  { question: 'Which city fought Rome?', options: ['Athens', 'Carthage', 'Sparta', 'Alexandria'], correct_index: 1 },
  { question: 'Who crossed the Alps?', options: ['Scipio', 'Hannibal', 'Hamilcar', 'Cato'], correct_index: 1, asks_ahead: true, explanation: 'Hannibal crossed in 218 BCE.' },
  { question: 'How many Punic Wars?', options: ['One', 'Two', 'Three', 'Four'], correct_index: 2 },
]

let host
let overlay
let completed

const openQuiz = (questions = QUESTIONS) => {
  completed = 0
  overlay = new QuizOverlay(host)
  overlay.show({ questions, shuffleMode: 'off', onComplete: () => { completed++ } })
  return overlay
}

// The read-gate is a separate feature with its own timing. Open it the way the clock would —
// _gateTick re-enables the buttons in place — because a click on a disabled button does nothing.
const answer = (displayIndex) => {
  overlay._gateUntil.set(overlay._index, 0)
  overlay._gateTick()
  host.querySelectorAll('[data-opt]')[displayIndex].click()
}

const text = () => host.textContent.replace(/\s+/g, ' ').trim()

beforeEach(() => {
  vi.useFakeTimers()
  host = document.createElement('div')
  document.body.appendChild(host)
})

afterEach(() => {
  overlay?.hide()
  host.remove()
  vi.useRealTimers()
})

/**
 * The read-gate is a countdown followed by the answers arriving one at a time. The countdown part
 * has to be a whole number of seconds, because a number that changes every 1000ms but appears
 * part-way through the first one reads as a stutter: measured in a browser before this was fixed,
 * the first number held for 600ms and the rest for 1000ms.
 *
 * The cascade's own length is not asserted here — it is tuning, and it moves. What must not move
 * is that whatever it costs, the countdown in front of it still gets whole seconds.
 */
describe('the read-gate arithmetic', () => {
  const CASCADE_MS = 1480   // REVEAL_LEAD + 3 × REVEAL_STAGGER + REVEAL, for four answers

  const gateFor = (question, options) => QuizOverlay._readGateMs({ question, options })

  it('leaves the countdown a whole number of seconds, whatever the question costs', () => {
    // A range of lengths, so this holds for the reading estimate generally and not for one string.
    for (const length of [10, 40, 90, 160, 240, 400, 800]) {
      const gate = gateFor('q'.repeat(length), ['a', 'b', 'c', 'd'])
      const countdown = gate - CASCADE_MS

      expect(countdown % 1000, `a ${length}-character question leaves a ragged ${countdown}ms countdown`).toBe(0)
    }
  })

  it('never counts down from fewer than 3, however short the question', () => {
    const gate = gateFor('Who?', ['a', 'b', 'c', 'd'])

    expect(gate - CASCADE_MS).toBeGreaterThanOrEqual(3000)
  })

  /**
   * Whole seconds are a coarse ruler, and the 3-second floor is above what an ordinary question
   * needs, so most of them land on the same gate. That is the cost of counting 3, 2, 1 every time
   * and it is deliberate — but it must not go so far as to stop responding to length at all.
   */
  it('still gives a genuinely long question longer, even in whole seconds', () => {
    const lengths = [10, 100, 300, 545, 800, 1500]
    const gates = lengths.map((n) => gateFor('q'.repeat(n), ['a', 'b', 'c', 'd']))

    for (let i = 1; i < gates.length; i++) {
      expect(gates[i], `a ${lengths[i]}-character question got less than a ${lengths[i - 1]}-character one`)
        .toBeGreaterThanOrEqual(gates[i - 1])
    }
    expect(gates.at(-1), 'length stopped mattering entirely').toBeGreaterThan(gates[0])
  })

  it('never holds a class longer than the reading estimate was ever allowed to ask for', () => {
    const gate = gateFor('q'.repeat(5000), ['a'.repeat(500), 'b', 'c', 'd'])

    // The estimate caps at 7s; the gate is that rounded to whole seconds, so it may land just
    // above. What it may not do is grow with the text once the cap is reached.
    expect(gate).toBeLessThanOrEqual(7000 + 1000)
  })
})

describe('the question card', () => {
  it('offers no Next or Previous — the answers are the only control', () => {
    openQuiz()
    expect(host.querySelector('[data-next]')).toBeNull()
    expect(host.querySelector('[data-prev]')).toBeNull()
    expect(host.querySelectorAll('[data-opt]')).toHaveLength(4)
  })

  it('does not label a look-ahead question as a sneak peek', () => {
    openQuiz([QUESTIONS[1]])
    expect(text()).not.toMatch(/sneak peek/i)
    // The idea survives, but as motion rather than words: a question that reaches ahead of the
    // story is not answered wrongly, it is just answered early, so it never gets the wobble.
    answer(0)
    expect(host.querySelector('.qz-wrong')).toBeNull()
  })

  it('says how the answer went without saying anything', () => {
    openQuiz()
    answer(1)
    // No praise, no encouragement — the pop and the colour of the row carry it.
    expect(text()).not.toMatch(/nice|great|perfect|brilliant|on fire|almost|good try|keep going/i)
    expect(host.querySelector('.qz-correct'), 'the right answer pops').not.toBeNull()
  })

  it('keeps the explanation, because that is what the question teaches', () => {
    openQuiz([QUESTIONS[1]])
    answer(1)
    expect(text()).toContain('Hannibal crossed in 218 BCE.')
  })

  it('moves to the next question half a second after the answer (Bart 11-30)', () => {
    openQuiz()
    answer(1)
    expect(host.querySelector('[data-pager]').textContent).toBe('Question 1 of 3')   // the feedback shows first
    expect(host.querySelector('.qz-correct')).not.toBeNull()

    vi.advanceTimersByTime(450)
    expect(host.querySelector('[data-pager]').textContent).toBe('Question 1 of 3')

    vi.advanceTimersByTime(60)
    expect(host.querySelector('[data-pager]').textContent).toBe('Question 2 of 3')
  })

  it('a single question shows no progress (Bart 11-03)', () => {
    openQuiz([QUESTIONS[0]])
    expect(host.querySelector('[data-pager]')).toBeNull()
    expect(text()).not.toContain('1 of 1')
  })

  it('shows the teacher\'s picture over the question, a site path only', () => {
    openQuiz([{ ...QUESTIONS[0], image_path: '/storage/lessons/1/uploads/a.webp' }, { ...QUESTIONS[2], image_path: 'javascript:alert(1)' }])
    expect(host.querySelector('[data-quiz-image]').getAttribute('src')).toBe('/storage/lessons/1/uploads/a.webp')
    answer(1)
    vi.advanceTimersByTime(5000)
    expect(host.querySelector('[data-quiz-image]')).toBeNull()
  })

  it('answers carry Kahoot\'s shapes, with the letter for screen readers', () => {
    openQuiz()
    const chips = [...host.querySelectorAll('[data-opt] [role="img"]')]
    expect(chips.map((c) => c.getAttribute('aria-label'))).toEqual(['A', 'B', 'C', 'D'])
    expect(chips[0].className).toContain('quiz-answer-0')
  })

  it('does not hold longer for an explanation: half a second is the pace (Bart 11-30)', () => {
    openQuiz([QUESTIONS[1], QUESTIONS[2]])
    answer(1)
    expect(text()).toContain('Hannibal crossed in 218 BCE.')
    vi.advanceTimersByTime(510)
    expect(host.querySelector('[data-pager]').textContent).toBe('Question 2 of 2')
  })

  it('carries the lesson score on from the earlier quizzes', () => {
    completed = 0
    overlay = new QuizOverlay(host)
    overlay.show({ questions: QUESTIONS, shuffleMode: 'off', scoreBefore: 40, onComplete: () => { completed++ } })
    expect(host.querySelector('[data-score-value]').textContent).toBe('40')
    answer(1)
    expect(overlay._score, 'the server still hears this quiz on its own').toBe(10)
    expect(overlay._lessonScore).toBe(50)
  })

  it('carries a streak on across quizzes', () => {
    overlay = new QuizOverlay(host)
    overlay.show({ questions: QUESTIONS, shuffleMode: 'off', streakBefore: 2 })
    answer(1)
    expect(overlay._score, 'third in a row earns the streak bonus').toBe(15)
  })

  it('scores the answer before it moves on', () => {
    openQuiz()
    answer(1)
    expect(overlay._score).toBe(10)
    vi.advanceTimersByTime(1700)
    expect(host.querySelector('[data-score-value]')).not.toBeNull()
  })
})

describe('the History Lines card', () => {
  const ART = { url: '/storage/lessons/1/ship.webp', place: 'Venice, 1271' }
  const showWith = (options) => {
    overlay = new QuizOverlay(host)
    overlay.show({ questions: QUESTIONS, shuffleMode: 'off', ...options })
  }

  it('stands on the lesson picture with its place, and keeps the same picture from card to card', () => {
    showWith({ artwork: ART })
    const art = host.querySelector('[data-quiz-art]')
    expect(art.querySelector('img').getAttribute('src')).toBe(ART.url)
    expect(art.textContent).toContain('Venice, 1271')
    answer(1)
    vi.advanceTimersByTime(600)
    expect(host.querySelector('[data-quiz-art]'), 'a new node would blink').toBe(art)
  })

  it('falls back to plain paper without a picture, with one that fails, and with an unsafe address', () => {
    showWith({})
    expect(host.querySelector('[data-quiz-art] img')).toBeNull()
    showWith({ artwork: { url: 'javascript:alert(1)', place: 'Venice' } })
    expect(host.querySelector('[data-quiz-art] img')).toBeNull()
    expect(text()).not.toContain('Venice')
    showWith({ artwork: ART })
    host.querySelector('[data-quiz-art] img').dispatchEvent(new Event('error'))
    expect(host.querySelector('[data-quiz-art]').children).toHaveLength(0)
  })

  it('shows context apart from the question only when there is some, and escapes it', () => {
    showWith({ questions: [{ ...QUESTIONS[0], context: 'In 1271 <b>Marco</b> left.' }, QUESTIONS[2]] })
    expect(host.querySelector('[data-quiz-context]').textContent).toBe('In 1271 <b>Marco</b> left.')
    expect(host.querySelector('.qz-question').textContent).toBe('Which city fought Rome?')
    answer(1)
    expect(overlay._result().answers[0].question_text, 'the teacher report keeps the question alone').toBe('Which city fought Rome?')
    vi.advanceTimersByTime(600)
    expect(host.querySelector('[data-quiz-context]')).toBeNull()
  })

  it('marks the right answer with a tick and a wrong pick with a cross, named for screen readers', () => {
    showWith({})
    answer(0)
    const rows = [...host.querySelectorAll('[data-opt]')]
    expect(rows.map((r) => r.querySelector('[data-verdict]')?.dataset.verdict)).toEqual(['wrong', 'correct', undefined, undefined])
    expect(rows[0].querySelector('[data-verdict]').getAttribute('aria-label')).toBe('Your answer')
    expect(rows[1].querySelector('[data-verdict]').getAttribute('aria-label')).toBe('Correct answer')
    expect(rows[2].querySelector('[role="img"]').getAttribute('aria-label')).toBe('C')
  })

  it('translates the progress and the points', () => {
    window.__lpLang = { 'Question :n of :total': 'Vraag :n van :total', ':count points': ':count punten' }
    showWith({ scoreBefore: 40 })
    expect(host.querySelector('[data-pager]').textContent).toBe('Vraag 1 van 3')
    expect(host.querySelector('[data-score]').textContent.trim()).toBe('40 punten')
    expect(host.querySelector('[data-score-value]').textContent).toBe('40')
    delete window.__lpLang
  })

  it('reviews a finished quiz on the same picture', () => {
    let run
    showWith({ questions: [QUESTIONS[0]], artwork: ART, onComplete: (r) => { run = r } })
    answer(0)
    vi.advanceTimersByTime(600)
    overlay._finish()
    overlay.review(run, { artwork: ART })
    expect(host.querySelector('[data-quiz-art] img')).not.toBeNull()
    expect(host.querySelector('[data-verdict="correct"]')).not.toBeNull()
  })
})

describe('the end screen', () => {
  const playThrough = () => {
    openQuiz()
    answer(1); vi.advanceTimersByTime(600)
    answer(1); vi.advanceTimersByTime(600)
    answer(2); vi.advanceTimersByTime(600)
  }

  it('counts down and hands the lesson back with no button to press', () => {
    playThrough()
    expect(host.querySelector('[data-done]')).toBeNull()
    expect(text()).toMatch(/Lesson starts in 5/)

    vi.advanceTimersByTime(1000)
    expect(text()).toMatch(/Lesson starts in 4/)

    vi.advanceTimersByTime(3000)
    expect(text()).toMatch(/Lesson starts in 1/)
    expect(completed).toBe(0)                 // still on screen at 1

    vi.advanceTimersByTime(1000)
    expect(completed).toBe(1)                 // …and gone at 0
    expect(host.innerHTML).toBe('')
  })

  it('lets a tap skip the rest of the countdown', () => {
    playThrough()
    host.querySelector('.qz-card').click()
    expect(completed).toBe(1)

    // The timer must not fire a second time after the overlay is gone.
    vi.advanceTimersByTime(6000)
    expect(completed).toBe(1)
  })

  it('keeps a Skip button while there is a leaderboard form to fill in', () => {
    completed = 0
    overlay = new QuizOverlay(host)
    overlay.show({ questions: QUESTIONS, shuffleMode: 'off', submitUrl: '/quiz-score', onComplete: () => { completed++ } })
    answer(1); vi.advanceTimersByTime(600)
    answer(1); vi.advanceTimersByTime(600)
    answer(2); vi.advanceTimersByTime(600)

    // Nothing may snatch the card away while a student is typing their name.
    expect(host.querySelector('[data-done]')).not.toBeNull()
    expect(text()).not.toMatch(/Lesson starts in/)
    vi.advanceTimersByTime(10000)
    expect(completed).toBe(0)
  })

  it('draws the stars and the score in the brand amber, not the warning yellow', () => {
    playThrough()
    const stars = [...host.querySelectorAll('.qz-star')].map((s) => s.getAttribute('class')).join(' ')
    expect(stars).toMatch(/fill-primary/)
    expect(host.innerHTML).not.toMatch(/(text|fill|bg)-warning/)
  })

  it('goes straight to the board on a later quiz once the child has joined, with their rank', async () => {
    const calls = []
    vi.stubGlobal('fetch', vi.fn(async (url, init) => {
      calls.push(JSON.parse(init.body))
      return { ok: true, json: async () => ({ top: [{ nickname: 'Fatima', score: 90 }, { nickname: 'Sem', score: 60 }], players: 2, rank: 2 }) }
    }))
    overlay = new QuizOverlay(host)
    overlay._joinedAs = 'Sem'          // joined on the lesson's first quiz
    overlay.show({ questions: [QUESTIONS[0]], shuffleMode: 'off', submitUrl: '/quiz-score', scoreBefore: 50 })
    answer(1); vi.advanceTimersByTime(600)
    expect(calls).toHaveLength(0)      // the score counts up first
    await vi.advanceTimersByTimeAsync(1500)
    expect(calls[0]).toMatchObject({ nickname: 'Sem', score: 10 })
    expect(text()).toMatch(/Leaderboard/)
    expect(text()).toMatch(/Sem · you/)
    vi.unstubAllGlobals()
  })

  it('sends this quiz as it was, even when Skip closes it during the upload', async () => {
    const calls = []
    let release
    vi.stubGlobal('fetch', vi.fn((url, init) => {
      calls.push(JSON.parse(init.body))
      if (calls.length === 1) return new Promise((r) => { release = () => r({ ok: true, json: async () => ({}) }) })
      return Promise.resolve({ ok: true, json: async () => ({ top: [], players: 1, rank: 1 }) })
    }))
    overlay = new QuizOverlay(host)
    const earlier = { result: { score: 10, correct: 1, total: 1, quiz_scene_id: 7 }, submitted: false }
    overlay.show({ questions: [QUESTIONS[0]], shuffleMode: 'off', submitUrl: '/quiz-score', quizSceneId: 9, unsent: [earlier] })
    answer(1); vi.advanceTimersByTime(600)
    host.querySelector('[data-nickname]').value = 'Sem'
    host.querySelector('[data-submit]').click()
    host.querySelector('[data-done]').click()                 // Skip while the earlier one uploads
    release()
    await vi.advanceTimersByTimeAsync(0)
    expect(calls[1]).toMatchObject({ quiz_scene_id: 9, total: 1, score: 10 })
    expect(host.innerHTML).toBe('')                            // nothing drawn over the lesson
    vi.unstubAllGlobals()
  })

  it('never shows the name form again once the name is known (Bart 11-30)', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => ({ top: [], players: 1, rank: 1 }) })))
    overlay = new QuizOverlay(host)
    overlay.show({ questions: [QUESTIONS[0]], shuffleMode: 'off', submitUrl: '/quiz-score', joinedAs: 'Noor' })
    answer(1); vi.advanceTimersByTime(600)
    expect(host.querySelector('[data-join]').classList.contains('hidden')).toBe(true)
    expect(host.querySelector('[data-done]').classList.contains('hidden')).toBe(true)
    vi.unstubAllGlobals()
  })

  it('brings Skip back when sending hangs', async () => {
    vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})))
    overlay = new QuizOverlay(host)
    overlay.show({ questions: [QUESTIONS[0]], shuffleMode: 'off', submitUrl: '/quiz-score', joinedAs: 'Noor' })
    answer(1); vi.advanceTimersByTime(600)
    await vi.advanceTimersByTimeAsync(6100)
    expect(host.querySelector('[data-done]').classList.contains('hidden')).toBe(false)
    vi.unstubAllGlobals()
  })

  it('shows the form after all when sending by itself fails', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, status: 422 })))
    overlay = new QuizOverlay(host)
    overlay.show({ questions: [QUESTIONS[0]], shuffleMode: 'off', submitUrl: '/quiz-score', joinedAs: 'Noor' })
    answer(1); vi.advanceTimersByTime(600)
    await vi.advanceTimersByTimeAsync(1500)
    expect(host.querySelector('[data-join]').classList.contains('hidden')).toBe(false)
    expect(text()).toMatch(/class code/i)
    vi.unstubAllGlobals()
  })

  it('uses the name given before the lesson, so no form is needed', async () => {
    const calls = []
    vi.stubGlobal('fetch', vi.fn(async (url, init) => {
      calls.push(JSON.parse(init.body))
      return { ok: true, json: async () => ({ top: [{ nickname: 'Noor', score: 10 }], players: 1, rank: 1 }) }
    }))
    overlay = new QuizOverlay(host)
    overlay.show({ questions: [QUESTIONS[0]], shuffleMode: 'off', submitUrl: '/quiz-score', joinedAs: 'Noor' })
    answer(1); vi.advanceTimersByTime(600)
    await vi.advanceTimersByTimeAsync(1500)
    expect(calls[0]).toMatchObject({ nickname: 'Noor' })
    expect(text()).toMatch(/Noor · you/)
    vi.unstubAllGlobals()
  })

  it('sends the quizzes a child skipped the board on when they join later', async () => {
    const calls = []
    vi.stubGlobal('fetch', vi.fn(async (url, init) => {
      calls.push(JSON.parse(init.body))
      return { ok: true, json: async () => ({ top: [{ nickname: 'Sem', score: 20 }], players: 1, rank: 1 }) }
    }))
    let first
    overlay = new QuizOverlay(host)
    overlay.show({ questions: [QUESTIONS[0]], shuffleMode: 'off', submitUrl: '/quiz-score', quizSceneId: 7, onComplete: (run) => { first = run } })
    answer(1); vi.advanceTimersByTime(600)
    host.querySelector('[data-done]').click()                  // skipped the board
    expect(first.submitted).toBe(false)

    overlay.show({ questions: [QUESTIONS[0]], shuffleMode: 'off', submitUrl: '/quiz-score', quizSceneId: 9, scoreBefore: first.score, unsent: [first] })
    answer(1); vi.advanceTimersByTime(600)
    host.querySelector('[data-nickname]').value = 'Sem'
    host.querySelector('[data-submit]').click()
    await vi.advanceTimersByTimeAsync(0)
    expect(calls.map((c) => c.quiz_scene_id)).toEqual([7, 9])
    expect(calls.every((c) => c.nickname === 'Sem' && c.score === 10)).toBe(true)
    expect(first.submitted).toBe(true)
    vi.unstubAllGlobals()
  })

  it('shows the child their own row and score when they are not in the top rows', () => {
    openQuiz()
    const top = Array.from({ length: 10 }, (_, i) => ({ nickname: `P${i}`, score: 200 - i }))
    overlay._renderLeaderboard({ top, players: 14, rank: 13, total_score: 40 }, 'Sem')
    const own = host.querySelector('[data-own-row]')
    expect(own.textContent.replace(/\s+/g, ' ')).toMatch(/13 Sem · you 40/)
  })

  it('finds the child in the top rows by name, whatever the case or a tie', () => {
    openQuiz()
    overlay._renderLeaderboard({ top: [{ nickname: 'Fatima', score: 60 }, { nickname: 'sem', score: 60 }], players: 2, rank: 1 }, 'Sem')
    expect(text()).toMatch(/sem · you/)
    expect(host.querySelector('[data-own-row]')).toBeNull()
  })

  it('does not take another class\'s Sem for you', () => {
    openQuiz()
    overlay._renderLeaderboard({ top: [{ nickname: 'Sem', score: 90 }], players: 2, rank: 2, total_score: 30 }, 'Sem')
    expect(text()).not.toMatch(/Sem · you 90/)
    expect(host.querySelector('[data-own-row]').textContent.replace(/\s+/g, ' ')).toMatch(/2 Sem · you 30/)
  })

  it('counts down on the leaderboard too', () => {
    openQuiz()
    overlay._renderLeaderboard({ top: [{ nickname: 'Fatima', score: 60 }], players: 4, rank: 1 }, 'Fatima')
    expect(host.querySelector('[data-done]')).toBeNull()
    expect(text()).toMatch(/Lesson starts in 5/)

    vi.advanceTimersByTime(5000)
    expect(completed).toBe(1)
  })
})

describe('open questions', () => {
  const MIXED = [
    { question: 'Which city fought Rome?', options: ['Athens', 'Carthage', 'Sparta', 'Alexandria'], correct_index: 1 },
    { type: 'open', question: 'Why did Hannibal take elephants?', options: [], correct_index: 0, explanation: 'To frighten the Roman army.' },
    { type: 'open', question: 'What would you have done?', options: [], correct_index: 0 },
  ]

  const type = (value) => {
    const area = host.querySelector('[data-open-input]')
    area.value = value
    area.dispatchEvent(new Event('input'))
  }

  it('has no read-gate, sends what was typed, and waits on Next when there is a model answer', () => {
    openQuiz(MIXED)
    answer(1)
    vi.advanceTimersByTime(600)
    expect(overlay._index).toBe(1)
    expect(host.querySelector('[data-gate-note]')).toBeNull()
    expect(host.querySelector('[data-open-send]').disabled).toBe(true)

    type('  To scare them.  ')
    host.querySelector('[data-open-send]').click()
    expect(text()).toContain('To scare them.')
    expect(host.querySelector('[data-open-model]').textContent).toContain('To frighten the Roman army.')

    vi.advanceTimersByTime(5000)
    expect(overlay._index).toBe(1)   // holds while the model answer is read
    host.querySelector('[data-open-next]').click()
    expect(overlay._index).toBe(2)

    // No model answer: Skip moves on by itself, like any answered card.
    host.querySelector('[data-open-skip]').click()
    vi.advanceTimersByTime(600)
    expect(host.querySelector('[data-final-score]')).not.toBeNull()
    expect(text()).toContain('1 of 1 correct')

    const result = overlay._result()
    expect(result.total).toBe(1)
    expect(result.correct).toBe(1)
    expect(result.score).toBe(10)   // the open answers earn nothing
    expect(result.answers[1]).toMatchObject({ chosen_text: 'To scare them.', correct_text: 'To frighten the Roman army.', was_correct: null, is_open: true })
    expect(result.answers[2]).toMatchObject({ chosen_text: '', is_open: true })
    expect(result.integrity.same_letter_streak).toBe(1)
  })

  it('a quiz of open questions only shows no stars and no "of correct"', () => {
    openQuiz([MIXED[2]])
    type('Stayed home.')
    host.querySelector('[data-open-send]').click()
    vi.advanceTimersByTime(600)
    expect(host.querySelector('.qz-star')).toBeNull()
    expect(text()).not.toContain('correct')
    expect(overlay._result().total).toBe(0)
  })
})
