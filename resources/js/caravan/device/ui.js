/**
 * The device's building blocks: buttons (every one 44 or 32 px tall, set here once), the screen root with
 * its `data-screen` hook, the back bar, a picture panel that falls back to a land colour, the one toast,
 * and the two motions (a refused tap shakes, a changed number pulses). Flat: no shadows anywhere.
 */
import { t } from '../../i18n.js'
import { el } from '../../scene/dom.js'
import { icon, roundIcon } from '../shared/icons.js'
import { LAND_COLOURS, LAND_LABELS } from '../shared/format.js'

export { el }

const reduced = () => globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

/** Set data-* hooks: { flag: 'x', taken: '' } -> data-flag="x" data-taken="". */
function hooks (node, data = {}) {
  for (const [k, v] of Object.entries(data)) if (v !== undefined && v !== null && v !== false) node.dataset[k] = String(v)
  return node
}

/**
 * A DaisyUI button, exactly `size` px tall (44 or 32). `onClick(button)` gets the button so a refusal can
 * shake it. `iconName` puts a line icon before the label.
 */
export function button (label, { size = 44, cls = 'btn-neutral', data, onClick, iconName, disabled = false, aria } = {}) {
  const b = el('button', `btn shadow-none ${cls}`)
  b.type = 'button'
  b.style.height = `${size}px`
  b.style.minHeight = `${size}px`
  if (iconName) b.appendChild(icon(iconName, size >= 44 ? 22 : 18))
  if (label) b.appendChild(el('span', '', label))
  if (aria) b.setAttribute('aria-label', aria)
  b.disabled = disabled
  hooks(b, data)
  if (onClick) b.addEventListener('click', () => onClick(b))
  return b
}

/** A round icon button, `size` px wide and tall; `label` is its accessible name. */
export function roundButton (iconName, label, opts = {}) {
  const size = opts.size ?? 44
  const b = button('', { ...opts, size, iconName, aria: label, cls: `btn-circle ${opts.cls ?? 'btn-neutral'}` })
  b.style.width = `${size}px`
  b.title = label
  return b
}

/** The visible screen's root, carrying the Playwright hook. */
export function screen (name, cls, ...children) {
  const s = el('section', `flex flex-1 flex-col gap-4 p-4 ${cls}`)
  s.dataset.screen = name
  s.append(...children.filter(Boolean))
  return s
}

/** "< Market": the round back button to the town square and the place's name. */
export function backBar (ctx, title) {
  const row = el('div', 'flex items-center gap-3')
  row.append(roundButton('back', t('Back to the square'), { data: { action: 'back' }, onClick: () => ctx.go('square') }), el('h1', 'font-history text-3xl font-semibold', title))
  return row
}

/** A small land chip: its colour and name. */
export function landChip (land) {
  const chip = el('span', 'inline-flex h-8 items-center rounded-full px-3 text-sm font-semibold text-primary-content', t(LAND_LABELS[land] ?? land ?? ''))
  chip.style.background = LAND_COLOURS[land] ?? '#94a3b8'
  return chip
}

/** Market and stable pictures: on a phone at most a third of the screen, so the rows under them show. */
export const NARROW_PICTURE = 'aspect-[4/3] max-h-[35vh] md:max-h-none'

/** A picture panel with an optional cut-out figure; a missing picture leaves the plain land colour. */
export function picture (src, { cutout = null, land = 'steppe', cls = 'aspect-[4/3]' } = {}) {
  const panel = el('div', `relative w-full overflow-hidden rounded-box ${cls}`)
  panel.style.background = LAND_COLOURS[land] ?? LAND_COLOURS.steppe
  const img = el('img', 'absolute inset-0 h-full w-full select-none object-cover')
  img.src = src
  img.alt = ''
  img.draggable = false
  img.addEventListener('error', () => img.remove(), { once: true })
  panel.appendChild(img)
  if (cutout) {
    const fig = el('img', 'absolute bottom-0 left-2 h-[85%] w-auto select-none object-contain')
    fig.src = cutout
    fig.alt = ''
    fig.draggable = false
    fig.addEventListener('error', () => fig.remove(), { once: true })
    panel.appendChild(fig)
  }
  return panel
}

/** An icon in a round badge with a line of text beside it. */
export function iconLine (iconName, text, cls = 'text-base') {
  const row = el('div', `flex items-center gap-3 ${cls}`)
  row.append(roundIcon(iconName), el('span', '', text))
  return row
}

export function shake (node) {
  if (!node?.animate || reduced()) return
  node.animate([{ translate: '0' }, { translate: '-6px' }, { translate: '6px' }, { translate: '-4px' }, { translate: '4px' }, { translate: '0' }], { duration: 320, easing: 'ease-in-out' })
}

export function pulse (node) {
  if (!node?.animate || reduced()) return
  node.animate([{ scale: '1' }, { scale: '1.25' }, { scale: '1' }], { duration: 420, easing: 'cubic-bezier(0.333, 1.567, 0.667, 1)' })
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
