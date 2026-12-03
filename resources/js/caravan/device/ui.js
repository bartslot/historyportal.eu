/**
 * The device's building blocks: buttons (every one 44 or 32 px tall, set here once), the screen root with
 * its `data-screen` hook, the one toast, the reconnecting pill, and the shake of a refused tap. Flat: no
 * shadows anywhere.
 */
import { t } from '../../i18n.js'
import { el } from '../../scene/dom.js'

export { el }

const reduced = () => globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

/** Set data-* hooks: { flag: 'x', taken: '' } -> data-flag="x" data-taken="". */
function hooks (node, data = {}) {
  for (const [k, v] of Object.entries(data)) if (v !== undefined && v !== null && v !== false) node.dataset[k] = String(v)
  return node
}

/**
 * A DaisyUI button, exactly `size` px tall (44 or 32). `onClick(button)` gets the button so a refusal can
 * shake it. `content` (a node) goes before the label.
 */
export function button (label, { size = 44, cls = 'btn-neutral', data, onClick, content, disabled = false, aria } = {}) {
  const b = el('button', `btn shadow-none ${cls}`)
  b.type = 'button'
  b.style.height = `${size}px`
  b.style.minHeight = `${size}px`
  if (content) b.appendChild(content)
  if (label) b.appendChild(el('span', '', label))
  if (aria) b.setAttribute('aria-label', aria)
  b.disabled = disabled
  hooks(b, data)
  if (onClick) b.addEventListener('click', () => onClick(b))
  return b
}

/** The visible screen's root, carrying the Playwright hook. */
export function screen (name, cls, ...children) {
  const s = el('section', `flex flex-1 flex-col gap-4 p-4 ${cls}`)
  s.dataset.screen = name
  s.append(...children.filter(Boolean))
  return s
}

export function shake (node) {
  if (!node?.animate || reduced()) return
  node.animate([{ translate: '0' }, { translate: '-6px' }, { translate: '6px' }, { translate: '-4px' }, { translate: '4px' }, { translate: '0' }], { duration: 320, easing: 'ease-in-out' })
}

/**
 * The one toast: a single [data-toast] element; a new message replaces the old one. It sits at the bottom
 * of the screen, so it never covers the HUD or a city's name (fix round 4, D43), and lets taps through to
 * whatever is under it. `show(text, { error: true })` marks a refusal, which `clearError()` takes away
 * again once an action succeeds.
 */
export function createToast (host) {
  const box = el('div', 'toast toast-bottom toast-center pointer-events-none z-50 hidden')
  // Clear of a phone's home bar.
  box.style.marginBottom = 'env(safe-area-inset-bottom)'
  const alert = el('div', 'alert max-w-md border border-base-300 bg-base-200 text-base text-base-content shadow-none')
  alert.setAttribute('role', 'status')
  alert.setAttribute('aria-live', 'polite')
  box.dataset.toast = ''
  box.appendChild(alert)
  host.appendChild(box)
  let timer = null
  let isError = false
  const hide = () => { box.classList.add('hidden'); isError = false }
  return {
    show (text, { error = false } = {}) {
      alert.textContent = text
      isError = error
      box.classList.remove('hidden')
      clearTimeout(timer)
      timer = setTimeout(hide, 3500)
    },
    clearError () {
      if (!isError) return
      clearTimeout(timer)
      hide()
    },
    hide () {
      clearTimeout(timer)
      hide()
    },
  }
}

/** A small "Reconnecting…" pill under the HUD while polls fail; `set(on)` shows or hides it. */
export function createReconnecting (host, below = () => 0) {
  const pill = el('div', 'fixed left-1/2 z-40 hidden -translate-x-1/2 items-center gap-2 rounded-full border border-base-300 bg-base-200 px-4 py-1 text-sm')
  pill.dataset.reconnecting = ''
  pill.setAttribute('role', 'status')
  pill.append(el('span', 'loading loading-dots loading-xs text-primary'), el('span', '', t('Reconnecting…')))
  host.appendChild(pill)
  return (on) => {
    pill.style.top = `${Math.max(0, below()) + 8}px`
    pill.classList.toggle('hidden', !on)
    pill.classList.toggle('flex', on)
  }
}
