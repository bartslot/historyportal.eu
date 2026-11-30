import { describe, it, expect, beforeEach, vi } from 'vitest'
import { askName, nameOk, lessonHasQuiz } from '../ask-name.js'

const memory = () => {
  const m = new Map()
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), m }
}

beforeEach(() => { document.body.innerHTML = '' })

describe('the name before the lesson', () => {
  it('only asks when the lesson has a quiz somewhere', () => {
    expect(lessonHasQuiz({ scenes: [{ quiz_questions: null }] })).toBe(false)
    expect(lessonHasQuiz({ scenes: [{}, { quiz_questions: [{ question: 'q' }] }] })).toBe(true)
    expect(lessonHasQuiz({ quiz_questions: [{ question: 'q' }], scenes: [] })).toBe(true)
  })

  it('takes a name of 2 to 24 characters', () => {
    expect(nameOk(' S ')).toBe(false)
    expect(nameOk('Sem')).toBe(true)
    expect(nameOk('x'.repeat(25))).toBe(false)
  })

  it('will not start without a name, then remembers it and the class code', () => {
    const storage = memory()
    const onDone = vi.fn()
    askName(document.body, { storage, hasClassroom: true, onDone })
    const submit = () => document.querySelector('[data-name-start]').click()

    submit()
    expect(onDone).not.toHaveBeenCalled()
    expect(document.body.textContent).toMatch(/at least 2 letters/)

    document.querySelector('[data-name-input]').value = 'Sem'
    document.querySelector('[data-name-class-code]').value = 'ab12'
    submit()
    expect(onDone).toHaveBeenCalledWith({ name: 'Sem', classCode: 'AB12' })
    expect(storage.m.get('lp_quiz_nickname')).toBe('Sem')
    expect(storage.m.get('lp_class_code')).toBe('AB12')
    expect(document.querySelector('[data-name-dialog]')).toBeNull()
  })

  it('fills in the name this device used before', () => {
    const storage = memory()
    storage.setItem('lp_quiz_nickname', 'Fatima')
    askName(document.body, { storage, onDone: () => {} })
    expect(document.querySelector('[data-name-input]').value).toBe('Fatima')
    expect(document.querySelector('[data-name-class-code]')).toBeNull()
  })
})
