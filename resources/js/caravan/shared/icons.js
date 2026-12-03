/**
 * Round icons for the caravan game (Bart: "make sure we use rounded icons"). Line icons are Heroicons
 * outline (24 px grid, 1.5 stroke); the animals are their painted pictures (/images/caravan/*.webp) in a
 * round badge. Flags: the family's SVG banner, or a round swatch of its colours when the file is missing.
 * Built with createElementNS and textContent: nothing here parses markup.
 */
import { ANIMAL_IMAGES, flagInfo, swatchBackground } from './format.js'

const SVG = 'http://www.w3.org/2000/svg'

/** Heroicons outline path data on a 24 x 24 grid. */
export const ICONS = {
  check: 'm4.5 12.75 6 6 9-13.5',
  lock: 'M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z',
  pin: 'M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z',
  trophy: 'M16.5 18.75h-9m9 0a3 3 0 0 1 3 3h-15a3 3 0 0 1 3-3m9 0v-3.375c0-.621-.503-1.125-1.125-1.125h-.871M7.5 18.75v-3.375c0-.621.504-1.125 1.125-1.125h.872m5.007 0H9.497m5.007 0a7.454 7.454 0 0 1-.982-3.172M9.497 14.25a7.454 7.454 0 0 0 .981-3.172M5.25 4.236c-.982.143-1.954.317-2.916.52A6.003 6.003 0 0 0 7.73 9.728M5.25 4.236V4.5c0 2.108.966 3.99 2.48 5.228M5.25 4.236V2.721C7.456 2.41 9.71 2.25 12 2.25c2.291 0 4.545.16 6.75.47v1.516M7.73 9.728a6.726 6.726 0 0 0 2.748 1.35m8.272-6.842V4.5c0 2.108-.966 3.99-2.48 5.228m2.48-5.228a25.772 25.772 0 0 1 2.916.52 6.003 6.003 0 0 1-5.395 4.972m0 0a6.726 6.726 0 0 1-2.749 1.35m0 0a6.772 6.772 0 0 1-3.044 0',
  // Heroicons check-badge: a city's seal.
  seal: 'M9 12.75 11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 0 1-1.043 3.296 3.745 3.745 0 0 1-3.296 1.043A3.745 3.745 0 0 1 12 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 0 1-3.296-1.043 3.745 3.745 0 0 1-1.043-3.296A3.745 3.745 0 0 1 3 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 0 1 1.043-3.296 3.746 3.746 0 0 1 3.296-1.043A3.746 3.746 0 0 1 12 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 0 1 3.296 1.043 3.746 3.746 0 0 1 1.043 3.296A3.745 3.745 0 0 1 21 12Z',
}

/** A line icon as an <svg>, stroked in currentColor. */
export function icon (name, size = 24) {
  const svg = document.createElementNS(SVG, 'svg')
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('width', String(size))
  svg.setAttribute('height', String(size))
  svg.setAttribute('fill', 'none')
  svg.setAttribute('stroke', 'currentColor')
  svg.setAttribute('stroke-width', '1.5')
  svg.setAttribute('stroke-linecap', 'round')
  svg.setAttribute('stroke-linejoin', 'round')
  svg.setAttribute('aria-hidden', 'true')
  const path = document.createElementNS(SVG, 'path')
  path.setAttribute('d', ICONS[name] ?? ICONS.pin)
  svg.appendChild(path)
  return svg
}

/**
 * An animal's painted picture in a round badge (`size` px, or `size: null` and `cls` sizes it), from
 * `imageUrl` (/images/caravan); `label` is its accessible name, none leaves it decorative.
 */
export function animalBadge (imageUrl, animal, { size = 32, cls = 'bg-base-300', label = '' } = {}) {
  const badge = document.createElement('span')
  badge.className = `inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full ${cls}`
  badge.dataset.animal = animal
  if (size) {
    badge.style.width = `${size}px`
    badge.style.height = `${size}px`
  }
  const img = document.createElement('img')
  img.src = `${imageUrl}/${ANIMAL_IMAGES[animal] ?? ''}`
  img.alt = label
  img.draggable = false
  img.className = 'h-[86%] w-[86%] select-none object-contain'
  badge.appendChild(img)
  return badge
}

/** A round badge (default 44 px; `size: null` leaves the size to `cls`) holding a line icon name, or any node. */
export function roundIcon (content, { size = 44, cls = 'bg-base-300 text-base-content' } = {}) {
  const badge = document.createElement('span')
  badge.className = `inline-flex shrink-0 items-center justify-center rounded-full ${cls}`
  if (size) {
    badge.style.width = `${size}px`
    badge.style.height = `${size}px`
  }
  badge.appendChild(typeof content === 'string' ? icon(content, Math.round((size || 44) * 0.55)) : content)
  return badge
}

function swatch (info, cls) {
  const s = document.createElement('span')
  s.className = `block rounded-full ${cls}`
  s.style.background = swatchBackground(info.colours)
  s.setAttribute('role', 'img')
  s.setAttribute('aria-label', info.family)
  return s
}

/**
 * A family's banner (`{flagUrl}/{id}.svg`), contained in its box; a round swatch of its colours when the
 * file fails to load. `cls` sizes it.
 */
export function flagBanner (flagUrl, flags, id, cls = 'h-20 w-28') {
  const info = flagInfo(flags, id)
  const img = document.createElement('img')
  img.src = `${flagUrl}/${encodeURIComponent(id)}.svg`
  img.alt = info.family
  img.draggable = false
  img.className = `select-none object-contain ${cls}`
  img.addEventListener('error', () => {
    const box = document.createElement('span')
    box.className = `flex items-center justify-center ${cls}`
    box.appendChild(swatch(info, 'aspect-square h-full'))
    img.replaceWith(box)
  }, { once: true })
  return img
}

/** A family as a round token (default 44 px; `size: null` leaves the size to `cls`): the banner cropped into a circle, or its swatch. */
export function flagToken (flagUrl, flags, id, { size = 44, cls = '' } = {}) {
  const info = flagInfo(flags, id)
  const token = document.createElement('span')
  token.className = `inline-block shrink-0 overflow-hidden rounded-full bg-base-300 ${cls}`
  if (size) {
    token.style.width = `${size}px`
    token.style.height = `${size}px`
  }
  token.dataset.flagToken = id
  const img = document.createElement('img')
  img.src = `${flagUrl}/${encodeURIComponent(id)}.svg`
  img.alt = info.family
  img.draggable = false
  img.className = 'h-full w-full select-none object-cover'
  img.addEventListener('error', () => img.replaceWith(swatch(info, 'h-full w-full')), { once: true })
  token.appendChild(img)
  return token
}
