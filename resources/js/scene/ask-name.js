/**
 * "What's your name?" before a pupil's own lesson starts (?play=solo, a lesson with a quiz).
 *
 * Bart, 2026-11-30, testing Marco Polo with a class: the name goes in first, before the lesson
 * opens, so every quiz in the lesson lands on one class leaderboard under that name (QuizOverlay
 * submits by itself once it has one) instead of a name form popping up mid-lesson.
 *
 * The name and class code are remembered on the device (the same keys the quiz form always used),
 * so a pupil who comes back only checks them and presses Start. Strings from the pupil go in by
 * property, never into markup.
 */
import { t } from '../i18n.js'
import { el } from './dom.js'

export const NAME_KEY = 'lp_quiz_nickname'
export const CLASS_KEY = 'lp_class_code'

/** A name the leaderboard takes: at least 2 letters, at most 24 characters. */
export const nameOk = (name) => {
  const s = String(name ?? '').trim()
  return s.length >= 2 && s.length <= 24
}

/** Does this lesson have a quiz anywhere (a lesson-wide set or a quiz scene)? */
export const lessonHasQuiz = (lesson) =>
  Boolean(lesson?.quiz_questions?.length) || Boolean(lesson?.scenes?.some(s => s?.quiz_questions?.length))

/**
 * @param {HTMLElement} host
 * @param {{ storage?: Storage|null, hasClassroom?: boolean, onDone: (r: {name: string, classCode: string}) => void }} opts
 */
export function askName (host, { storage = null, hasClassroom = false, onDone }) {
  const read = (k) => { try { return storage?.getItem(k) || '' } catch { return '' } }
  const dialog = el('dialog', 'modal modal-bottom sm:modal-middle')
  dialog.dataset.nameDialog = ''
  const form = el('form', 'modal-box flex flex-col gap-4')
  form.method = 'dialog'
  form.noValidate = true
  form.appendChild(el('h2', 'text-xl font-bold', t('Join the leaderboard')))

  let codeEl = null
  if (hasClassroom) {
    codeEl = el('input', 'input input-bordered w-full uppercase')
    codeEl.type = 'text'
    codeEl.maxLength = 8
    codeEl.placeholder = t('Class code…')
    codeEl.setAttribute('aria-label', t('Class code…'))
    codeEl.value = read(CLASS_KEY)
    codeEl.dataset.nameClassCode = ''
    form.appendChild(codeEl)
  }
  const nameEl = el('input', 'input input-bordered w-full')
  nameEl.type = 'text'
  nameEl.maxLength = 24
  nameEl.autocomplete = 'nickname'
  nameEl.placeholder = t('Your name…')
  nameEl.setAttribute('aria-label', t('Your name…'))
  nameEl.value = read(NAME_KEY)
  nameEl.dataset.nameInput = ''
  const error = el('p', 'min-h-4 text-xs text-error')
  error.setAttribute('aria-live', 'polite')

  const start = el('button', 'btn btn-primary btn-lg', t('Start'))
  start.type = 'submit'
  start.dataset.nameStart = ''
  const actions = el('div', 'modal-action')
  actions.appendChild(start)
  form.append(nameEl, error, actions)

  // The pupil cannot get past this: Esc does nothing, and there is no backdrop to tap.
  dialog.addEventListener('cancel', (e) => e.preventDefault())
  form.addEventListener('submit', (e) => {
    e.preventDefault()
    const name = nameEl.value.trim()
    if (!nameOk(name)) { error.textContent = t('Pick a name (at least 2 letters).'); nameEl.focus(); return }
    const classCode = (codeEl?.value || '').trim().toUpperCase()
    try {
      storage?.setItem(NAME_KEY, name)
      if (classCode) storage?.setItem(CLASS_KEY, classCode)
    } catch { /* private mode: the name still lives for this lesson */ }
    dialog.close?.()
    dialog.remove()
    onDone({ name, classCode })
  })

  dialog.appendChild(form)
  host.appendChild(dialog)
  dialog.showModal?.()
  ;(nameEl.value ? start : nameEl).focus?.()
  return dialog
}
