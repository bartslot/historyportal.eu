import { describe, it, expect, vi, beforeEach } from 'vitest'
import { QuizEditorSlides } from '../QuizEditorSlides.js'

vi.stubGlobal('ResizeObserver', class { observe () {} disconnect () {} })

const blank = () => ({ question: '', image_path: null, options: ['', '', '', ''], correct_index: 0 })
const filled = () => ({ question: 'Who sailed?', image_path: null, options: ['Tasman', 'Cook', '', ''], correct_index: 0 })

describe('the quiz card on the stage', () => {
  let host, onGenerate, onEdit, slides

  beforeEach(() => {
    document.body.innerHTML = '<div id="h"></div>'
    host = document.getElementById('h')
    onGenerate = vi.fn()
    onEdit = vi.fn()
    slides = new QuizEditorSlides(host, { onGenerate, onEdit })
  })

  it('a quiz just added shows the card at once: a question and four answers, empty, to type on', () => {
    slides.show({ questions: [blank(), blank()], sceneId: 1 })
    expect(slides.isVisible).toBe(true)
    expect(host.querySelector('[data-edit="question"]').dataset.placeholder).toBeTruthy()
    expect(host.querySelectorAll('[data-edit="option"]')).toHaveLength(4)
  })

  it('the button generates only on a click, and shows it is working until the questions come', () => {
    slides.show({ questions: [blank()], sceneId: 1 })
    expect(onGenerate).not.toHaveBeenCalled()
    host.querySelector('[data-generate]').click()
    expect(onGenerate).toHaveBeenCalledTimes(1)
    expect(host.querySelector('[data-generate]').disabled).toBe(true)
    slides.update([filled()])
    expect(host.querySelector('[data-generate]')).toBeNull()
  })

  it('a failed click is a button again', () => {
    slides.show({ questions: [blank()], sceneId: 1 })
    host.querySelector('[data-generate]').click()
    slides.generateFailed()
    expect(host.querySelector('[data-generate]').disabled).toBe(false)
  })

  it('once anything is typed the button goes: a second click belongs to the panel, which asks first', () => {
    slides.show({ questions: [{ ...blank(), question: 'Mine' }], sceneId: 1 })
    expect(host.querySelector('[data-generate]')).toBeNull()
    slides.show({ questions: [{ ...blank(), context: 'Mine' }], sceneId: 2 })
    expect(host.querySelector('[data-generate]')).toBeNull()
  })

  it('typing into an empty answer hands over the slot it is in', () => {
    slides.show({ questions: [blank()], sceneId: 1 })
    const third = host.querySelector('[data-opt="2"]')
    third.textContent = 'De Zeehaen'
    third.dispatchEvent(new Event('blur'))
    expect(onEdit).toHaveBeenCalledWith({ question: 0, option: 2, text: 'De Zeehaen' })
  })
})

describe('an open question on the stage', () => {
  it('shows the box your class types in and an editable model answer, sent as option -1', async () => {
    const { QuizEditorSlides } = await import('../QuizEditorSlides.js')
    const host = document.createElement('div')
    document.body.appendChild(host)
    const edits = []
    const slides = new QuizEditorSlides(host, { onEdit: (e) => edits.push(e) })
    slides.show({ questions: [{ type: 'open', question: 'Why?', options: [], correct_index: 0, explanation: '' }], sceneId: 1 })

    expect(host.querySelector('[data-open-box]')).not.toBeNull()
    expect(host.querySelectorAll('[data-row]').length).toBe(0)
    const model = host.querySelector('[data-opt="-1"]')
    model.focus()
    model.textContent = 'Because.'
    model.dispatchEvent(new Event('blur'))
    expect(edits).toEqual([{ question: 0, option: -1, text: 'Because.' }])
    slides.hide()
    host.remove()
  })
})

describe('a question with context on the stage', () => {
  it('shows the context above the question, editable, sent as option -2; without one there is no empty field', () => {
    document.body.innerHTML = '<div id="h"></div>'
    const host = document.getElementById('h')
    const onEdit = vi.fn()
    const slides = new QuizEditorSlides(host, { onEdit })
    slides.show({ questions: [{ ...filled(), context: 'In 1642.' }, filled()], sceneId: 1 })

    const context = host.querySelector('[data-quiz-context]')
    expect(context.textContent).toBe('In 1642.')
    context.dispatchEvent(new Event('blur'))
    expect(onEdit).not.toHaveBeenCalled()
    context.textContent = 'In 1642, from Batavia.'
    context.dispatchEvent(new Event('blur'))
    expect(onEdit).toHaveBeenCalledWith({ question: 0, option: -2, text: 'In 1642, from Batavia.' })

    slides.go(1)
    expect(host.querySelector('[data-quiz-context]')).toBeNull()
  })
})
